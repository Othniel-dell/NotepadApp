import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { Ionicons } from '@expo/vector-icons';
import { useNotepad } from '@/context/NotepadContext';
import { VoiceMemo } from '@/types/notepad';
import { formatDuration } from '@/utils/date';
import { createId } from '@/utils/id';

interface VoiceRecorderModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (memo: VoiceMemo) => void;
}

const BAR_COUNT = 28;
const MAX_WAVE_HEIGHT = 60;
const IDLE_BARS = Array.from({ length: BAR_COUNT }, () => 0.08);

const VOICE_RECORDING_OPTIONS = {
  ...RecordingPresets.HIGH_QUALITY,
  isMeteringEnabled: true,
};

function normalizeMetering(metering: number | undefined): number {
  if (typeof metering === 'number' && Number.isFinite(metering)) {
    // -160 dBFS is silence; -48 dBFS is quiet room; -2 dBFS is shouting
    const minDb = -48;
    const maxDb = -2;
    const clamped = Math.max(minDb, Math.min(maxDb, metering));
    const linear = (clamped - minDb) / (maxDb - minDb);
    // Power curve makes quiet speech stay small and shouting spike tall
    const curved = Math.pow(linear, 1.35);
    return Math.max(0.08, Math.min(1, 0.08 + curved * 0.92));
  }
  return 0.12;
}

function downsampleWaveform(samples: number[], targetCount: number): number[] {
  if (samples.length === 0) {
    return Array.from({ length: targetCount }, (_, i) =>
      0.25 + 0.45 * Math.abs(Math.sin(i * 0.55))
    );
  }
  if (samples.length <= targetCount) {
    return Array.from({ length: targetCount }, (_, i) => {
      const idx = Math.floor((i / targetCount) * samples.length);
      return samples[Math.min(idx, samples.length - 1)];
    });
  }
  const bucketSize = samples.length / targetCount;
  return Array.from({ length: targetCount }, (_, i) => {
    const start = Math.floor(i * bucketSize);
    const end = Math.max(start + 1, Math.floor((i + 1) * bucketSize));
    let maxVal = 0.16;
    for (let j = start; j < end && j < samples.length; j++) {
      if (samples[j] > maxVal) maxVal = samples[j];
    }
    return maxVal;
  });
}

async function persistWebBlobUri(uri: string): Promise<string> {
  if (Platform.OS !== 'web' || !uri.startsWith('blob:')) {
    return uri;
  }
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          resolve(uri);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read audio blob'));
      reader.readAsDataURL(blob);
    });
  } catch {
    return uri;
  }
}

export function VoiceRecorderModal({
  visible,
  onClose,
  onSave,
}: VoiceRecorderModalProps) {
  const { colors, triggerHaptic } = useNotepad();
  const recorder = useAudioRecorder(VOICE_RECORDING_OPTIONS);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [durationMs, setDurationMs] = useState(0);
  const [waveBars, setWaveBars] = useState<number[]>(IDLE_BARS);

  const samplesRef = useRef<number[]>([]);

  useEffect(() => {
    if (!visible) {
      samplesRef.current = [];
      return;
    }
    let active = true;
    (async () => {
      try {
        const perm = await requestRecordingPermissionsAsync();
        if (!active) return;
        setHasPermission(perm.granted);
        if (!perm.granted) {
          Alert.alert(
            'Microphone permission',
            'Please allow microphone access to record voice notes.'
          );
          onClose();
        }
      } catch {
        if (active) setHasPermission(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [visible, onClose]);

  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      const st = recorder.getStatus();
      setDurationMs(st.durationMillis);
      const amp = normalizeMetering(st.metering);
      samplesRef.current.push(amp);
      setWaveBars((prev) => [...prev.slice(1), amp]);
    }, 60);
    return () => clearInterval(interval);
  }, [isRecording, recorder]);

  const handleStart = async () => {
    if (isBusy || isRecording) return;
    setIsBusy(true);
    try {
      if (hasPermission === false) {
        const perm = await requestRecordingPermissionsAsync();
        if (!perm.granted) {
          Alert.alert(
            'Microphone permission',
            'Microphone access is required to record.'
          );
          return;
        }
        setHasPermission(true);
      }
      samplesRef.current = [];
      setDurationMs(0);
      setWaveBars(IDLE_BARS);

      try {
        await setAudioModeAsync({
          allowsRecording: true,
          playsInSilentMode: true,
          shouldRouteThroughEarpiece: false,
        });
      } catch {
        // Proceed with recording even if audio mode update is unsupported
      }
      await recorder.prepareToRecordAsync();
      recorder.record();
      setIsRecording(true);
      triggerHaptic('medium');
    } catch (error) {
      console.warn('Failed to start recording:', error);
      const msg = error instanceof Error ? error.message : String(error);
      Alert.alert('Recording error', msg || 'Could not start microphone recording.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleStopAndSave = async () => {
    if (isBusy || !isRecording) return;
    setIsBusy(true);
    setIsRecording(false);
    const finalDurationMs = recorder.getStatus().durationMillis || durationMs;
    const waveform = downsampleWaveform(samplesRef.current, BAR_COUNT);
    try {
      await recorder.stop();
      try {
        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
          shouldRouteThroughEarpiece: false,
        });
      } catch {
        // Ignore audio mode reset errors
      }
      const rawUri = recorder.uri ?? recorder.getStatus().url;
      triggerHaptic('light');
      if (rawUri) {
        const finalUri = await persistWebBlobUri(rawUri);
        onSave({
          id: createId(),
          uri: finalUri,
          durationMs: Math.max(finalDurationMs, 500),
          waveform,
          createdAt: Date.now(),
        });
      }
      setDurationMs(0);
      setWaveBars(IDLE_BARS);
      onClose();
    } catch (error) {
      console.warn('Failed to stop recording:', error);
      Alert.alert('Recording error', 'Could not save recording.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleCancel = async () => {
    if (isRecording) {
      setIsRecording(false);
      try {
        await recorder.stop();
        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
          shouldRouteThroughEarpiece: false,
        });
      } catch {
        // Ignore cleanup errors on cancel
      }
    }
    setDurationMs(0);
    setWaveBars(IDLE_BARS);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.modalBackdrop }]}
        onPress={handleCancel}
      >
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={() => {}}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Voice recording
            </Text>
            <Pressable onPress={handleCancel} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.statusArea}>
            <View style={styles.timerRow}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isRecording
                      ? colors.danger
                      : colors.textMuted,
                  },
                ]}
              />
              <Text style={[styles.timer, { color: colors.textPrimary }]}>
                {formatDuration(durationMs)}
              </Text>
            </View>

            <View style={styles.waveContainer}>
              {waveBars.map((amp, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.waveBar,
                    {
                      height: Math.max(4, Math.round(amp * MAX_WAVE_HEIGHT)),
                      backgroundColor: isRecording
                        ? colors.accent
                        : colors.switchTrackOff,
                    },
                  ]}
                />
              ))}
            </View>

            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {isRecording
                ? 'Recording... Tap stop when finished'
                : 'Tap the microphone to start recording'}
            </Text>
          </View>

          <View style={styles.controls}>
            {isRecording ? (
              <Pressable
                onPress={handleStopAndSave}
                disabled={isBusy}
                style={({ pressed }) => [
                  styles.recordBtn,
                  { backgroundColor: colors.danger },
                  pressed && styles.btnPressed,
                ]}
                accessibilityLabel="Stop and save recording"
              >
                <Ionicons name="stop" size={28} color="#FFFFFF" />
              </Pressable>
            ) : (
              <Pressable
                onPress={handleStart}
                disabled={isBusy}
                style={({ pressed }) => [
                  styles.recordBtn,
                  { backgroundColor: colors.accent },
                  pressed && styles.btnPressed,
                ]}
                accessibilityLabel="Start recording"
              >
                <Ionicons name="mic" size={30} color="#FFFFFF" />
              </Pressable>
            )}
          </View>

          <Text style={[styles.hint, { color: colors.textMuted }]}>
            {isRecording ? 'Tap to save' : 'Tap to record'}
          </Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 32,
    borderTopWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
  },
  statusArea: {
    alignItems: 'center',
    marginBottom: 22,
    gap: 12,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  timer: {
    fontSize: 34,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  waveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 64,
    gap: 4,
    paddingHorizontal: 8,
  },
  waveBar: {
    width: 4,
    borderRadius: 2,
    minHeight: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  controls: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPressed: {
    transform: [{ scale: 0.94 }],
    opacity: 0.9,
  },
  hint: {
    textAlign: 'center',
    fontSize: 12.5,
    marginTop: 10,
  },
});
