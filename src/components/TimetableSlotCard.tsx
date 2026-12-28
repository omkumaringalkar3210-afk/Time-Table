import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Platform, Pressable, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TimetableEntry } from '@/data/timetable-data';
import { GlassShadows } from '@/theme/glass-theme';
import { useTheme } from '@/theme/theme-context';

interface TimetableSlotCardProps {
  slot: TimetableEntry;
  status: 'ongoing' | 'upcoming' | 'ended';
  isEdited?: boolean;
  onEdit?: () => void;
}

export function TimetableSlotCard({
  slot,
  status,
  isEdited = false,
  onEdit,
}: TimetableSlotCardProps) {
  const { theme, isDark } = useTheme();
  const isOngoing = status === 'ongoing';
  const isEnded = status === 'ended';
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!isOngoing) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 900,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isOngoing]);

  const getTypeMeta = () => {
    switch (slot.type) {
      case 'lab':
        return {
          label: 'LAB',
          color: theme.emerald,
          bg: theme.emeraldDim,
        };
      case 'tutorial':
        return {
          label: 'TUTORIAL',
          color: theme.amber,
          bg: theme.amberDim,
        };
      case 'doubt':
        return {
          label: 'DOUBT SESSION',
          color: theme.purple,
          bg: theme.purpleDim,
        };
      default:
        return {
          label: 'LECTURE',
          color: theme.textSecondary,
          bg: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(148, 163, 184, 0.12)',
        };
    }
  };

  const typeMeta = getTypeMeta();
  const isDoubt = slot.type === 'doubt';
  const liveColor = isDoubt ? theme.purple : theme.liveAccent;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isOngoing ? theme.bgLiveCard : theme.bgCard,
          borderColor: isOngoing
            ? isDoubt
              ? theme.purple
              : theme.cyanBorderActive
            : isEdited
              ? 'rgba(251, 191, 36, 0.45)'
              : theme.borderLight,
        },
        isDoubt &&
        !isOngoing && {
          borderColor: isDark ? 'rgba(192, 132, 252, 0.28)' : 'rgba(147, 51, 234, 0.25)',
        },
        isEdited && !isOngoing && styles.cardEdited,
        isEnded && styles.cardEnded,
        Platform.select({
          web: {
            backdropFilter: 'blur(36px) saturate(180%)',
            WebkitBackdropFilter: 'blur(36px) saturate(180%)',
            backgroundImage: isDark
              ? isOngoing
                ? 'linear-gradient(145deg, rgba(44, 230, 250, 0.16) 0%, rgba(4, 20, 30, 0.46) 55%, rgba(0, 0, 0, 0.65) 100%)'
                : 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 45%, rgba(0, 0, 0, 0.35) 100%)'
              : isOngoing
              ? 'linear-gradient(145deg, rgba(236, 254, 255, 0.92) 0%, rgba(224, 249, 248, 0.72) 100%)'
              : 'linear-gradient(145deg, rgba(255, 255, 255, 0.68) 0%, rgba(255, 255, 255, 0.36) 100%)',
            boxShadow: isOngoing ? theme.shadowLiveCard : theme.shadowCard,
            transition: 'transform 0.2s ease, box-shadow 0.25s ease, border-color 0.25s ease',
          } as any,
          default: isOngoing ? GlassShadows.cyanGlow : GlassShadows.cardSoft,
        }),
      ]}
    >
      {/* Subtle luminous sheen on ongoing card */}
      {isOngoing && (
        <View
          pointerEvents={Platform.OS === 'web' ? undefined : 'none'}
          style={[
            styles.liveAmbientSheen,
            Platform.OS === 'web' && ({ pointerEvents: 'none' } as any),
            {
              backgroundColor: isDoubt
                ? 'rgba(168, 85, 247, 0.08)'
                : isDark
                  ? 'rgba(44, 230, 250, 0.06)'
                  : 'rgba(54, 198, 204, 0.08)',
            },
          ]}
        />
      )}

      {/* Top row: Time + Live Now pill (inline) | Type badge + Edit icon */}
      <View style={styles.topRow}>
        <View style={styles.timeAndLiveWrap}>
          <Text
            style={[
              styles.timeText,
              {
                color: isOngoing ? theme.textPrimary : theme.textSecondary,
              },
            ]}
          >
            {slot.startTime} — {slot.endTime}
          </Text>

          {isOngoing && (
            <View
              style={[
                styles.liveBadge,
                {
                  backgroundColor: isDoubt ? theme.purpleDim : theme.liveBadgeBg,
                  borderColor: isDoubt ? theme.purple : theme.liveBadgeBorder,
                },
                Platform.select({
                  web: {
                    boxShadow: isDark
                      ? `0 0 14px ${liveColor}38`
                      : `0 2px 10px ${liveColor}22`,
                  } as any,
                }),
              ]}
            >
              <Animated.View
                style={[
                  styles.livePulseDot,
                  { backgroundColor: liveColor, opacity: pulseAnim },
                ]}
              />
              <Text style={[styles.liveBadgeText, { color: liveColor }]}>LIVE NOW</Text>
            </View>
          )}
        </View>

        <View style={styles.badgeRow}>
          {isEdited && (
            <View
              style={[
                styles.editedBadge,
                {
                  backgroundColor: theme.amberDim,
                  borderColor: isDark ? 'rgba(251, 191, 36, 0.5)' : 'rgba(217, 119, 6, 0.45)',
                },
              ]}
            >
              <Ionicons name="pencil" size={9} color={theme.amber} />
              <Text style={[styles.editedBadgeText, { color: theme.amber }]}>EDITED</Text>
            </View>
          )}

          <View
            style={[
              styles.typeBadge,
              {
                backgroundColor: typeMeta.bg,
                borderColor:
                  slot.type === 'lecture'
                    ? isDark
                      ? 'rgba(255, 255, 255, 0.14)'
                      : 'rgba(148, 163, 184, 0.3)'
                    : `${typeMeta.color}55`,
              },
            ]}
          >
            <Text style={[styles.typeBadgeText, { color: typeMeta.color }]}>
              {typeMeta.label}
            </Text>
          </View>

          {onEdit && (
            <Pressable
              onPress={onEdit}
              hitSlop={8}
              accessibilityLabel={`Edit ${slot.subject}`}
              style={({ pressed }) => [
                styles.editIconBtn,
                {
                  backgroundColor: isDark
                    ? 'rgba(255, 255, 255, 0.05)'
                    : 'rgba(148, 163, 184, 0.12)',
                  borderColor: isDark
                    ? 'rgba(255, 255, 255, 0.12)'
                    : 'rgba(148, 163, 184, 0.28)',
                },
                Platform.select({
                  web: { cursor: 'pointer' } as any,
                }),
                pressed && { opacity: 0.65 },
              ]}
            >
              <Ionicons name="create-outline" size={13} color={theme.cyan} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Subject Title */}
      <Text
        style={[
          styles.subjectTitle,
          { color: theme.textPrimary },
          isOngoing && { color: liveColor },
          isEnded && { color: theme.textMuted },
          isDoubt && !isOngoing && { color: theme.purple },
        ]}
        numberOfLines={2}
      >
        {slot.subject}
      </Text>

      {/* Original subject shown for doubt sessions */}
      {slot.type === 'doubt' && slot.originalSubject ? (
        <Text style={[styles.originalSubjectText, { color: theme.purple }]} numberOfLines={1}>
          Substitutes: {slot.originalSubject}
        </Text>
      ) : null}

      {slot.subjectCode ? (
        <Text style={[styles.subjectCode, { color: theme.cyan }]}>{slot.subjectCode}</Text>
      ) : null}

      {/* Clean inline Meta Row: Room + Teacher (matching reference image) */}
      {(Boolean(slot.room && slot.room.trim() && slot.room !== '-') ||
        Boolean(slot.teacher && slot.teacher.trim() && slot.teacher !== '-')) && (
          <View style={styles.metaRow}>
            {Boolean(slot.room && slot.room.trim() && slot.room !== '-') && (
              <View style={styles.metaItem}>
                <Ionicons
                  name="location"
                  size={13}
                  color={isOngoing ? liveColor : theme.textMuted}
                />
                <Text
                  style={[
                    styles.metaText,
                    { color: isOngoing ? theme.textSecondary : theme.textMuted },
                  ]}
                >
                  Room: {slot.room}
                </Text>
              </View>
            )}

            {Boolean(slot.teacher && slot.teacher.trim() && slot.teacher !== '-') && (
              <View style={[styles.metaItem, { flex: 1, minWidth: 140 }]}>
                <Ionicons
                  name="people"
                  size={13}
                  color={isOngoing ? liveColor : theme.textMuted}
                />
                <Text
                  style={[
                    styles.metaText,
                    { color: isOngoing ? theme.textSecondary : theme.textMuted, flexShrink: 1 },
                  ]}
                  numberOfLines={1}
                >
                  {slot.teacher}
                </Text>
              </View>
            )}
          </View>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1.4,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: 13,
    position: 'relative',
    overflow: 'hidden',
  },
  liveAmbientSheen: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  cardEdited: {
    borderLeftWidth: 3.5,
  },
  cardEnded: {
    opacity: 0.62,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  timeAndLiveWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    flex: 1,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.2,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  livePulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  liveBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  editedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
  },
  editedBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  editIconBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectTitle: {
    fontSize: 21,
    fontWeight: '800',
    lineHeight: 27,
    letterSpacing: 0.2,
    marginBottom: 4,
  },
  originalSubjectText: {
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 0.3,
    marginBottom: 6,
    fontStyle: 'italic',
    opacity: 0.8,
  },
  subjectCode: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 14,
    marginTop: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontSize: 12.5,
    fontWeight: '500',
  },
});
