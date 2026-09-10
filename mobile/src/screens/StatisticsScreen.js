import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { statsService } from '../services/statsService';
import { Typography, Spacing } from '../theme';

const { width: SCREEN_W } = Dimensions.get('window');

function StatRow({ label, value, color, colors }) {
  return (
    <View style={styles.statRow}>
      <Text style={[Typography.styles.body, { color: colors.textSecondary, flex: 1 }]}>{label}</Text>
      <Text style={[Typography.styles.bodyMedium, { color: color || colors.text }]}>{value ?? '—'}</Text>
    </View>
  );
}

function MiniBarChart({ data, colors }) {
  if (!data || data.length === 0) return null;
  const maxVal = Math.max(...data.map((d) => d.value || 0), 1);
  const barW = Math.max(((SCREEN_W - Spacing.screenHorizontal * 2 - Spacing.cardPadding * 2) / data.length) - 4, 8);

  return (
    <View style={styles.chartContainer}>
      {data.map((d, i) => {
        const h = Math.max(((d.value || 0) / maxVal) * 80, 4);
        return (
          <View key={i} style={styles.barWrap}>
            <Text style={[Typography.styles.tiny, { color: colors.textSecondary, marginBottom: 4 }]}>
              {d.value || 0}
            </Text>
            <View style={[styles.bar, { height: h, width: barW, backgroundColor: colors.primary }]} />
            <Text style={[Typography.styles.tiny, { color: colors.textTertiary, marginTop: 4 }]}>
              {d.label || ''}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export default function StatisticsScreen() {
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const [stats, setStats] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [streak, setStreak] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const [advRes, weekRes, streakRes] = await Promise.all([
        statsService.getAdvanced(user.user_id),
        statsService.getWeekly(user.user_id),
        statsService.getStreak(user.user_id),
      ]);
      setStats(advRes.stats);
      setWeekly(weekRes.weekly || []);
      setStreak(streakRes.currentStreak);
    } catch (e) { console.warn(e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }, [user]);

  useEffect(() => { loadStats(); }, [loadStats]);

  if (loading) return <LoadingSpinner style={{ flex: 1, backgroundColor: colors.background }} />;

  const taskStats = stats?.taskStats || {};
  const habitStreaks = stats?.habitStreaks || [];
  const weeklyChartData = weekly.map((w) => ({ label: w.week_label || w.week || '', value: w.completed_tasks || 0 }));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadStats(); }} tintColor={colors.primary} />}
      >
        <Text style={[Typography.styles.screenTitle, { color: colors.text, marginBottom: Spacing.xl }]}>
          Statistics
        </Text>

        {/* Streak card */}
        <Card style={[styles.streakCard, { backgroundColor: colors.primary }]} padding={false}>
          <View style={styles.streakInner}>
            <Text style={{ fontSize: 48 }}>🔥</Text>
            <Text style={{ fontSize: 48, fontWeight: '800', color: '#fff' }}>{streak ?? 0}</Text>
            <Text style={{ fontSize: 15, color: 'rgba(255,255,255,0.85)' }}>Day Streak</Text>
          </View>
        </Card>

        {/* Task stats */}
        <Card style={styles.section}>
          <Text style={[Typography.styles.cardTitle, { color: colors.text, marginBottom: 14 }]}>
            📋 Task Overview
          </Text>
          <StatRow label="Total Tasks" value={taskStats.total} colors={colors} />
          <StatRow label="Completed" value={taskStats.completed} color={colors.success} colors={colors} />
          <StatRow label="Pending" value={taskStats.pending} color={colors.warning} colors={colors} />
          <StatRow label="High Priority" value={taskStats.highPriority} color={colors.error} colors={colors} />
        </Card>

        {/* Weekly chart */}
        {weeklyChartData.length > 0 && (
          <Card style={styles.section}>
            <Text style={[Typography.styles.cardTitle, { color: colors.text, marginBottom: 14 }]}>
              📊 Weekly Completions
            </Text>
            <MiniBarChart data={weeklyChartData.slice(-6)} colors={colors} />
          </Card>
        )}

        {/* Habit streaks */}
        {habitStreaks.length > 0 && (
          <Card style={styles.section}>
            <Text style={[Typography.styles.cardTitle, { color: colors.text, marginBottom: 14 }]}>
              ⚡ Habit Streaks
            </Text>
            {habitStreaks.slice(0, 5).map((h, i) => (
              <View key={i} style={styles.habitStreakRow}>
                <Text style={[Typography.styles.bodyMedium, { color: colors.text, flex: 1 }]} numberOfLines={1}>
                  {h.habit_name}
                </Text>
                <View style={[styles.streakBadge, { backgroundColor: colors.warning + '20' }]}>
                  <Text style={[Typography.styles.captionMedium, { color: colors.warning }]}>
                    🔥 {h.current_streak || 0}
                  </Text>
                </View>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.screenHorizontal, paddingBottom: 40, paddingTop: Spacing.lg },
  streakCard: { borderRadius: Spacing.radius.xl, marginBottom: Spacing.lg, overflow: 'hidden' },
  streakInner: { alignItems: 'center', paddingVertical: 28, gap: 4 },
  section: { marginBottom: Spacing.lg },
  statRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 0.5 },
  chartContainer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', paddingTop: 8, paddingBottom: 4, height: 120 },
  barWrap: { alignItems: 'center' },
  bar: { borderRadius: 4 },
  habitStreakRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  streakBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Spacing.radius.round },
});
