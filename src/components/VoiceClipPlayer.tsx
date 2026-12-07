import React, { useEffect, useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  setAudioModeAsync,
  setIsAudioActiveAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import { Ionicons } from '@expo/vector-icons';
import { useNotepad } from '@/context/NotepadContext';
import { VoiceMemo } from '@/types/notepad';
import { formatDuration } from '@/utils/date';

interface VoiceClipPlayerProps {
  memo: VoiceMemo;
  onDelete?: () => void;
  compact?: boolean;
}

const BAR_COUNT = 26;

function buildFallbackBars(seed: string): number[] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return Array.from({ length: BAR_COUNT }, (_, idx) => {
    const val = Math.abs(Math.sin((hash + idx * 17) * 0.45));
    return Math.max(0.22, Math.min(1, 0.22 + val * 0.78));
  });
}

export function VoiceClipPlayer({
  memo,
  onDelete,
  compact = false,
}: VoiceClipPlayerProps) {
  const { colors, triggerHaptic } = useNotepad();
  const player = useAudioPlayer(memo.uri, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (status.didJustFinish) {
      player.seekTo(0).catch(() => {});
    }
  }, [status.didJustFinish, player]);

  const bars = useMemo(() => {
    if (memo.waveform && memo.waveform.length > 0) {
      return memo.waveform.slice(0, BAR_COUNT);
    }
    return buildFallbackBars(memo.id);
  }, [memo.waveform, memo.id]);

  const totalMs =
    status.duration > 0 ? status.duration * 1000 : memo.durationMs;
  const currentMs = status.currentTime * 1000;
  const progress =
    totalMs > 0 ? Math.min(1, Math.max(0, currentMs / totalMs)) : 0;
  const activeBarCount = Math.round(progress * bars.length);

  const handleTogglePlay = async () => {
    triggerHaptic('selection');
    if (status.playing) {
      player.pause();
      return;
    }

    if (Platform.OS !== 'web') {
      try {
        await setIsAudioActiveAsync(true);
        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
          shouldRouteThroughEarpiece: false,
          interruptionMode: 'doNotMix',
        });
      } catch {
        // Continue playback even if audio mode call fails
      }
    }

    if (status.duration > 0 && status.currentTime >= status.duration - 0.1) {
      await player.seekTo(0);
    }

    player.play();
  };

  const maxBarHeight = compact ? 18 : 24;

  return (
    <View
      style={[
        styles.container,
        compact && styles.containerCompact,
        {
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.border,
        },
      ]}
    >
      <Pressable
        onPress={handleTogglePlay}
        hitSlop={6}
        style={[styles.playBtn, { backgroundColor: colors.accent }]}
        accessibilityLabel={
          status.playing ? 'Pause voice memo' : 'Play voice memo'
        }
      >
        <Ionicons
          name={status.playing ? 'pause' : 'play'}
          size={15}
          color="#FFFFFF"
          style={!status.playing ? styles.playIconOffset : undefined}
        />
      </Pressable>

      <View style={styles.trackArea}>
        <View style={[styles.waveRow, { height: maxBarHeight }]}>
          {bars.map((amp, idx) => {
            const isPlayed = idx < activeBarCount;
            return (
              <View
                key={idx}
                style={[
                  styles.waveBar,
                  {
                    height: Math.max(4, Math.round(amp * maxBarHeight)),
                    backgroundColor: isPlayed
                      ? colors.accent
                      : colors.switchTrackOff,
                  },
                ]}
              />
            );
          })}
        </View>
        <View style={styles.metaRow}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Voice note
          </Text>
          <Text style={[styles.duration, { color: colors.textMuted }]}>
            {status.playing || currentMs > 100
              ? `${formatDuration(currentMs)} / ${formatDuration(totalMs)}`
              : formatDuration(totalMs)}
          </Text>
        </View>
      </View>

      {onDelete && (
        <Pressable
          onPress={onDelete}
          hitSlop={8}
          style={styles.deleteBtn}
          accessibilityLabel="Remove voice memo"
        >
          <Ionicons name="close" size={16} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 10,
    paddingVertical: 9,
    gap: 10,
  },
  containerCompact: {
    paddingVertical: 7,
    paddingHorizontal: 9,
  },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIconOffset: {
    marginLeft: 2,
  },
  trackArea: {
    flex: 1,
    gap: 5,
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
  },
  waveBar: {
    flex: 1,
    borderRadius: 2,
    maxWidth: 4,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
  },
  duration: {
    fontSize: 11.5,
    fontVariant: ['tabular-nums'],
  },
  deleteBtn: {
    padding: 4,
  },
});
