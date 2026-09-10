import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { statsService } from '../services/statsService';
import { taskService } from '../services/taskService';
import { Typography, Spacing } from '../theme';
import { formatDate, isOverdue } from '../utils/dateHelpers';

const PRIORITY_COLORS = { high: '#EF4444', medium: '#F59E0B', low: '#10B981' };

function StatCard({ label, value, icon, color, colors }) {
  return (
    <Card style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Feather name={icon} size={22} color={color} />
      </View>
      <Text style={[Typography.styles.heroTitle, { color: colors.text, fontSize: 28 }]}>
        {value ?? '—'}
      </Text>
      <Text style={[Typography.styles.tiny, { color: colors.textSecondary }]}>{label}</Text>
    </Card>
  );
}

export default function DashboardScreen() {
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [streak, setStreak] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [statsRes, tasksRes, streakRes] = await Promise.all([
        statsService.getDashboard(user.user_id),
        taskService.getDashboardTasks(),
        statsService.getStreak(user.user_id),
      ]);
      setStats(statsRes.dashboard);
      setTasks(tasksRes.tasks || []);
      setStreak(streakRes.currentStreak);
    } catch (e) {
      console.warn('Dashboard load error', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  function onRefresh() {
    setRefreshing(true);
    loadData();
  }

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) return <LoadingSpinner style={{ flex: 1, backgroundColor: colors.background }} />;

  const pendingTasks = tasks.filter((t) => t.status !== 'Completed');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        contentContainerStyle={styles.scroll}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[Typography.styles.caption, { color: colors.textSecondary }]}>{greeting()},</Text>
            <Text style={[Typography.styles.screenTitle, { color: colors.text }]}>
              {user?.name?.split(' ')[0]} 👋
            </Text>
          </View>
          {streak > 0 && (
            <View style={[styles.streakBadge, { backgroundColor: colors.warning + '20' }]}>
              <Text style={{ fontSize: 18 }}>🔥</Text>
              <Text style={[Typography.styles.captionMedium, { color: colors.warning }]}>
                {streak} day streak
              </Text>
            </View>
          )}
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard label="Total Tasks" value={stats?.totalTasks} icon="check-square" color={colors.primary} colors={colors} />
          <StatCard label="Completed" value={stats?.completedTasks} icon="check-circle" color={colors.success} colors={colors} />
          <StatCard label="Habits" value={stats?.totalHabits} icon="activity" color={colors.info} colors={colors} />
          <StatCard label="Done Today" value={stats?.completedHabitsToday} icon="zap" color={colors.warning} colors={colors} />
        </View>

        {/* Recent tasks */}
        <View style={styles.section}>
          <Text style={[Typography.styles.sectionTitle, { color: colors.text, marginBottom: 12 }]}>
            Upcoming Tasks
          </Text>
          {pendingTasks.length === 0 ? (
            <Card>
              <Text style={[Typography.styles.body, { color: colors.textSecondary, textAlign: 'center', paddingVertical: 12 }]}>
                🎉 All caught up!
              </Text>
            </Card>
          ) : (
            pendingTasks.slice(0, 5).map((task) => (
              <Card key={task.task_id} style={styles.taskCard}>
                <View style={styles.taskRow}>
                  <View
                    style={[
                      styles.priorityDot,
                      { backgroundColor: PRIORITY_COLORS[task.priority] || colors.textTertiary },
                    ]}
                  />
                  <View style={styles.taskInfo}>
                    <Text style={[Typography.styles.bodyMedium, { color: colors.text }]} numberOfLines={1}>
                      {task.title}
                    </Text>
                    {task.due_date && (
                      <Text
                        style={[
                          Typography.styles.tiny,
                          { color: isOverdue(task.due_date) ? colors.error : colors.textSecondary },
                        ]}
                      >
                        {isOverdue(task.due_date) ? '⚠ Overdue · ' : ''}
                        {formatDate(task.due_date)}
                      </Text>
                    )}
                  </View>
                  <View style={[styles.priorityBadge, { backgroundColor: (PRIORITY_COLORS[task.priority] || colors.primary) + '18' }]}>
                    <Text style={[Typography.styles.tiny, { color: PRIORITY_COLORS[task.priority] || colors.primary, fontWeight: '600' }]}>
                      {task.priority || 'normal'}
                    </Text>
                  </View>
                </View>
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.screenHorizontal, paddingBottom: 32 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Spacing.radius.round,
    gap: 4,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    gap: 4,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  section: { marginBottom: Spacing.xl },
  taskCard: { marginBottom: Spacing.sm, padding: Spacing.md },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  priorityDot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  taskInfo: { flex: 1 },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Spacing.radius.sm,
  },
});
