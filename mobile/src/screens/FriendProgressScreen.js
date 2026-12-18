import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { friendService } from '../services/friendService';
import { Typography, Spacing } from '../theme';

function StatCard({ icon, value, label, color, colors }) {
  return (
    <View style={[styles.statCard, { borderColor: color }]}>
      <View style={[styles.iconBox, { backgroundColor: color + '18' }]}>
        <Feather name={icon} size={22} color={color} />
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

export default function FriendProgressScreen({ route, navigation }) {
  const { colors, isDark } = useTheme();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [relationship, setRelationship] = useState('none'); // 'none', 'pending', 'friends'

  const { userId } = route.params;

  const loadProgress = async () => {
    try {
      const res = await friendService.getFriendProgress(userId);
      setProgress(res.progress);
      
      // Also fetch relationship status
      const searchRes = await friendService.searchUsers(progress?.email || '');
      if (searchRes.users && searchRes.users.length > 0) {
        const user = searchRes.users.find(u => u.user_id === userId);
        if (user) setRelationship(user.relationship_status || 'none');
      }
    } catch (e) {
      console.warn(e.message);
      Alert.alert('Error', 'Failed to load progress');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProgress();
  }, [userId]);

  const onRefresh = () => {
    setRefreshing(true);
    loadProgress();
  };

  const handleSendRequest = async () => {
    try {
      await friendService.sendRequest(userId);
      setRelationship('pending');
      Alert.alert('Success', 'Friend request sent!');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleMessage = () => {
    Alert.alert('Coming Soon', 'Messaging feature coming soon!');
  };

  const handleSendGift = () => {
    Alert.alert('Coming Soon', 'Gift feature coming soon!');
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <LoadingSpinner style={{ flex: 1, backgroundColor: colors.background }} />
      </SafeAreaView>
    );
  }

  if (!progress) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <View style={styles.empty}>
          <Feather name="user-x" size={48} color={colors.textTertiary} />
          <Text style={[Typography.styles.bodyMedium, { color: colors.textSecondary, marginTop: 8 }]}>
            Could not load profile
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const isFriend = relationship === 'friends';
  const isPending = relationship === 'pending';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={styles.header}>
          <View style={styles.avatarWrapper}>
            <View style={[styles.avatarLarge, { backgroundColor: colors.primary }]}>
              <Text style={{ fontSize: 48, fontWeight: '700', color: '#fff' }}>
                {progress.name?.charAt(0).toUpperCase() || '?'}
              </Text>
            </View>
          </View>
          <Text style={styles.name}>{progress.name}</Text>
          <Text style={styles.email}>{progress.email}</Text>
          
          {/* Friend Status Badge */}
          <View style={[
            styles.statusBadge, 
            { 
              backgroundColor: isFriend ? colors.success + '18' : isPending ? colors.warning + '18' : colors.primary + '18'
            }
          ]}>
            <Text style={[
              Typography.styles.tiny, 
              { 
                color: isFriend ? colors.success : isPending ? colors.warning : colors.primary,
                fontWeight: '600'
              }
            ]}>
              {isFriend ? 'Friends' : isPending ? 'Request Pending' : 'Not Friends'}
            </Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            icon="check-square"
            value={progress.completedTasks || 0}
            label="Completed Tasks"
            color={colors.primary}
            colors={colors}
          />
          <StatCard
            icon="activity"
            value={progress.completedHabits || 0}
            label="Completed Habits"
            color={colors.success}
            colors={colors}
          />
          <StatCard
            icon="target"
            value="0"
            label="Active Streaks"
            color={colors.warning}
            colors={colors}
          />
          <StatCard
            icon="trending-up"
            value="0"
            label="Current Streak"
            color={colors.info || colors.primary}
            colors={colors}
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsSection}>
          <Text style={[Typography.styles.captionMedium, { color: colors.textSecondary, marginBottom: 12 }]}>
            Quick Actions
          </Text>
          <View style={styles.actionButtons}>
            {!isFriend && !isPending ? (
              <TouchableOpacity 
                style={[styles.actionBtn, { backgroundColor: colors.primary, flex: 1 }]}
                onPress={handleSendRequest}
              >
                <Feather name="user-plus" size={18} color="#fff" />
                <Text style={{ color: '#fff', fontWeight: '600', marginLeft: 8 }}>Add Friend</Text>
              </TouchableOpacity>
            ) : isPending ? (
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.warning, flex: 1 }]}>
                <Feather name="clock" size={18} color="#fff" />
                <Text style={{ color: '#fff', fontWeight: '600', marginLeft: 8 }}>Request Pending</Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.primary }]} onPress={handleMessage}>
                  <Feather name="message-square" size={18} color="#fff" />
                  <Text style={{ color: '#fff', fontWeight: '600', marginLeft: 8 }}>Message</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.success }]} onPress={handleSendGift}>
                  <Feather name="gift" size={18} color="#fff" />
                  <Text style={{ color: '#fff', fontWeight: '600', marginLeft: 8 }}>Send Gift</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: 32 },
  header: {
    alignItems: 'center',
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.screenHorizontal,
  },
  avatarWrapper: {
    marginBottom: Spacing.md,
  },
  avatarLarge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 2,
  },
  email: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Spacing.radius.round,
    marginTop: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screenHorizontal,
    marginBottom: Spacing.xl,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: Spacing.radius.lg,
    borderWidth: 2,
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  actionsSection: {
    paddingHorizontal: Spacing.screenHorizontal,
    paddingTop: Spacing.lg,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: Spacing.radius.md,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
});