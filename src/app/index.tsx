import React, { useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { getCurrentUser } from '@/storage/preferences-storage';
import { BackgroundOrbs } from '@/components/BackgroundOrbs';
import { useTheme } from '@/theme/theme-context';

export default function IndexScreen() {
  const router = useRouter();
  const { theme } = useTheme();

  useEffect(() => {
    let mounted = true;
    (async () => {
      await new Promise((resolve) => setTimeout(resolve, 200));
      const user = await getCurrentUser();
      if (!mounted) return;

      if (user && user.username && user.branchId && user.divisionId && user.subdivisionId) {
        router.replace('/timetable');
      } else {
        router.replace('/setup');
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: Platform.OS === 'web' ? 'transparent' : theme.bgBase },
      ]}
    >
      <BackgroundOrbs />
      <View style={styles.centerContent}>
        <View
          style={[
            styles.logoBadge,
            {
              backgroundColor: theme.cyanDim,
              borderColor: theme.cyanBorderActive,
            },
          ]}
        >
          <Text style={styles.logoEmoji}>⚡</Text>
        </View>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          CAMPUS CONNECT
        </Text>
        <Text style={[styles.subtitle, { color: theme.cyan }]}>TIMETABLE</Text>
        <ActivityIndicator color={theme.cyan} size="small" style={{ marginTop: 24 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    alignItems: 'center',
  },
  logoBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoEmoji: {
    fontSize: 32,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 3,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 4,
    marginTop: 4,
  },
});
