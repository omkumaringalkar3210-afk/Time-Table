import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '@/components/GlassCard';
import { SubjectStats, TrackedSubject } from '@/services/attendance-service';
import { useTheme } from '@/theme/theme-context';

interface AttendanceSubjectCardProps {
  subject: TrackedSubject;
  stats: SubjectStats;
  onImportPress: () => void;
  onHistoryPress: () => void;
  onSettingsPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const AttendanceSubjectCard: React.FC<AttendanceSubjectCardProps> = ({
  subject,
  stats,
  onImportPress,
  onHistoryPress,
  style,
}) => {
  const { theme, isDark } = useTheme();
  const isLab = subject.classType === 'lab';
  const typeColor = isLab ? theme.purple : theme.cyan;
  const isNA = stats.percentage < 0;
  const isMeeting = stats.isMeetingTarget;
  const statusColor = isNA
    ? theme.textMuted
    : isMeeting
      ? theme.emerald
      : theme.rose;

  const percentDisplay = isNA ? 'N/A' : `${stats.percentage}%`;
  const progressRatio =
    isNA || stats.totalConducted === 0
      ? 0
      : Math.min(1, stats.totalAttended / stats.totalConducted);

  let statusMessage = '';
  if (isNA) {
    statusMessage = 'No classes conducted yet';
  } else if (isMeeting) {
    statusMessage = `On track! Meeting ${stats.target}% target`;
  } else if (stats.classesNeededToReachTarget === -1) {
    statusMessage = '100% target missed — attend all upcoming classes!';
  } else if (stats.classesNeededToReachTarget > 0) {
    statusMessage = `Attend next ${stats.classesNeededToReachTarget} class${stats.classesNeededToReachTarget > 1 ? 'es' : ''} to reach ${stats.target}%`;
  }

  return (
    <GlassCard style={[styles.card, style]}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.titleContainer}>
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.typeBadge,
                {
                  backgroundColor: isLab ? theme.purpleDim : theme.cyanDim,
                  borderColor: typeColor,
                },
              ]}
            >
              <Text style={[styles.typeBadgeText, { color: typeColor }]}>
                {isLab ? 'LAB / PRACTICAL' : 'LECTURE'}
              </Text>
            </View>
            <View
              style={[
                styles.targetBadge,
                { backgroundColor: theme.bgGlass },
              ]}
            >
              <Text style={[styles.targetBadgeText, { color: theme.textSecondary }]}>
                Target: {stats.target}%
              </Text>
            </View>
            {subject.previousConducted > 0 && (
              <View
                style={[
                  styles.importedBadge,
                  {
                    backgroundColor: theme.cyanDim,
                    borderColor: theme.cyanBorder,
                  },
                ]}
              >
                <Text style={[styles.importedBadgeText, { color: theme.cyan }]}>
                  Past Data Added
                </Text>
              </View>
            )}
          </View>
          <Text style={[styles.subjectName, { color: theme.textPrimary }]} numberOfLines={2}>
            {subject.subjectName}
          </Text>
        </View>

        {/* Percentage Box */}
        <View
          style={[
            styles.percentBox,
            {
              borderColor: statusColor,
              backgroundColor: isDark ? 'rgba(6, 12, 24, 0.72)' : 'rgba(255, 255, 255, 0.9)',
            },
          ]}
        >
          <Text style={[styles.percentNumber, { color: statusColor }]}>
            {percentDisplay}
          </Text>
          <Text style={[styles.percentLabel, { color: statusColor }]}>
            {isNA ? 'NO DATA' : isMeeting ? 'ON TRACK' : 'SHORT'}
          </Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View
          style={[
            styles.progressBarBackground,
            {
              backgroundColor: isDark
                ? 'rgba(255, 255, 255, 0.08)'
                : 'rgba(148, 163, 184, 0.2)',
            },
          ]}
        >
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${progressRatio * 100}%`,
                backgroundColor: statusColor,
              },
            ]}
          />
          <View
            style={[
              styles.targetMarker,
              {
                left: `${Math.min(99, stats.target)}%`,
                backgroundColor: isDark ? '#FFFFFF' : '#0F172A',
              },
            ]}
          />
        </View>
      </View>

      {/* Status Alert */}
      <View
        style={[
          styles.statusAlert,
          {
            backgroundColor: isNA
              ? theme.bgGlass
              : isMeeting
                ? theme.emeraldDim
                : theme.roseDim,
          },
        ]}
      >
        <Ionicons
          name={
            isNA
              ? 'information-circle-outline'
              : isMeeting
                ? 'checkmark-circle'
                : 'alert-circle'
          }
          size={14}
          color={statusColor}
        />
        <Text style={[styles.statusAlertText, { color: statusColor }]} numberOfLines={1}>
          {statusMessage}
        </Text>
      </View>

      {/* Metrics Row */}
      <View
        style={[
          styles.metricsRow,
          {
            backgroundColor: isDark
              ? 'rgba(0, 0, 0, 0.24)'
              : 'rgba(241, 245, 249, 0.85)',
          },
        ]}
      >
        <View style={styles.metricItem}>
          <Text style={[styles.metricLabel, { color: theme.textMuted }]}>CONDUCTED</Text>
          <Text style={[styles.metricValue, { color: theme.textPrimary }]}>
            {stats.totalConducted}
          </Text>
        </View>
        <View style={[styles.metricDivider, { backgroundColor: theme.borderMuted }]} />
        <View style={styles.metricItem}>
          <Text style={[styles.metricLabel, { color: theme.emerald }]}>ATTENDED</Text>
          <Text style={[styles.metricValue, { color: theme.emerald }]}>
            {stats.totalAttended}
          </Text>
        </View>
        <View style={[styles.metricDivider, { backgroundColor: theme.borderMuted }]} />
        <View style={styles.metricItem}>
          <Text style={[styles.metricLabel, { color: theme.rose }]}>MISSED</Text>
          <Text style={[styles.metricValue, { color: theme.rose }]}>
            {stats.totalMissed}
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[
            styles.actionBtn,
            {
              backgroundColor: theme.bgPillAction,
              borderColor: theme.borderAction,
            },
            Platform.select({ web: { cursor: 'pointer' } as any }),
          ]}
          onPress={onImportPress}
          activeOpacity={0.7}
        >
          <Ionicons name="cloud-upload-outline" size={14} color={theme.cyan} />
          <Text style={[styles.actionBtnText, { color: theme.cyan }]}>
            {subject.previousConducted > 0 ? 'Edit Past Totals' : '+ Add Past Totals'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            {
              backgroundColor: theme.bgGlass,
              borderColor: theme.borderMuted,
            },
            Platform.select({ web: { cursor: 'pointer' } as any }),
          ]}
          onPress={onHistoryPress}
          activeOpacity={0.7}
        >
          <Ionicons name="time-outline" size={14} color={theme.textSecondary} />
          <Text style={[styles.actionBtnText, { color: theme.textSecondary }]}>
            History & Logs
          </Text>
        </TouchableOpacity>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    marginVertical: 6,
    borderRadius: 18,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    paddingRight: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  targetBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  targetBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  importedBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  importedBadgeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  subjectName: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
  },
  percentBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    minWidth: 78,
  },
  percentNumber: {
    fontSize: 18,
    fontWeight: '900',
  },
  percentLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  progressContainer: {
    marginBottom: 10,
  },
  progressBarBackground: {
    height: 8,
    borderRadius: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  targetMarker: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    zIndex: 2,
    opacity: 0.75,
  },
  statusAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    marginBottom: 12,
  },
  statusAlertText: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricDivider: {
    width: 1,
    height: 20,
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '800',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  actionBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
