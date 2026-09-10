import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { notificationService } from '../services/notificationService';
import { Typography, Spacing } from '../theme';
import { timeAgo } from '../utils/dateHelpers';

const NOTIF_ICONS = {
  friend_request: 'user-plus',
  friend_accepted: 'users',
  task_reminder: 'check-square',
  habit_reminder: 'activity',
  general: 'bell',
};

function NotifItem({ notif, onRead, onDelete, colors }) {
  const read = notif.is_read;
  const icon = NOTIF_ICONS[notif.type] || 'bell';

  return (
    <TouchableOpacity onPress={() => !read && onRead(notif.id)} activeOpacity={0.85}>
      <Card style={[styles.notifCard, !read && { borderLeftWidth: 3, borderLeftColor: colors.primary }]}>
        <View style={styles.row}>
          <View style={[styles.iconBox, { backgroundColor: read ? colors.inputBackground : colors.primaryGhost }]}>
            <Feather name={icon} size={20} color={read ? colors.textTertiary : colors.primary} />
          </View>
          <View style={styles.content}>
            <Text style={[Typography.styles.bodyMedium, { color: colors.text }]} numberOfLines={2}>
              {notif.message}
            </Text>
            <Text style={[Typography.styles.tiny, { color: colors.textSecondary, marginTop: 3 }]}>
              {timeAgo(notif.created_at)}
            </Text>
          </View>
          <TouchableOpacity onPress={() => onDelete(notif.id)} style={styles.delBtn}>
            <Feather name="trash-2" size={15} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

export default function NotificationsScreen() {
  const { colors, isDark } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await notificationService.getAll();
      setNotifications(res.notifications || []);
    } catch (e) { console.warn(e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleRead(id) {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
    } catch (e) { console.warn(e.message); }
  }

  async function handleReadAll() {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (e) { Alert.alert('Error', e.message); }
  }

  async function handleDelete(id) {
    try {
      await notificationService.delete(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (e) { Alert.alert('Error', e.message); }
  }

  if (loading) return <LoadingSpinner style={{ flex: 1, backgroundColor: colors.background }} />;

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.topBar}>
        <View>
          <Text style={[Typography.styles.screenTitle, { color: colors.text }]}>Notifications</Text>
          {unreadCount > 0 && (
            <Text style={[Typography.styles.tiny, { color: colors.textSecondary }]}>
              {unreadCount} unread
            </Text>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={handleReadAll} style={[styles.markAllBtn, { backgroundColor: colors.primaryGhost }]}>
            <Text style={[Typography.styles.captionMedium, { color: colors.primary }]}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <NotifItem
            notif={item}
            onRead={handleRead}
            onDelete={handleDelete}
            colors={colors}
          />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <EmptyState icon="bell" title="No notifications" subtitle="You're all caught up!" />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: Spacing.screenHorizontal, paddingTop: Spacing.lg, paddingBottom: Spacing.md },
  markAllBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: Spacing.radius.round },
  list: { paddingHorizontal: Spacing.screenHorizontal, paddingBottom: 32 },
  notifCard: { marginBottom: Spacing.sm, padding: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconBox: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  content: { flex: 1 },
  delBtn: { padding: 4 },
});
