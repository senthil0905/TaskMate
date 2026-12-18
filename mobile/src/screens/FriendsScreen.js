import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Alert, TextInput, SectionList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { friendService } from '../services/friendService';
import { Typography, Spacing } from '../theme';

function Avatar({ name, size = 44, colors }) {
  const initials = name
    ? name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : '?';
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary }]}>
      <Text style={{ fontSize: size * 0.38, fontWeight: '700', color: '#fff' }}>{initials}</Text>
    </View>
  );
}

function FriendRow({ friend, onRemove, colors }) {
  return (
    <Card style={styles.userRow}>
      <Avatar name={friend.name} colors={colors} />
      <View style={styles.userInfo}>
        <Text style={[Typography.styles.bodyMedium, { color: colors.text }]}>{friend.name}</Text>
        <Text style={[Typography.styles.tiny, { color: colors.textSecondary }]}>{friend.email}</Text>
      </View>
      <TouchableOpacity onPress={() => onRemove(friend.user_id)} style={[styles.iconBtn, { backgroundColor: colors.errorLight || colors.error + '18' }]}>
        <Feather name="user-minus" size={16} color={colors.error} />
      </TouchableOpacity>
    </Card>
  );
}

function RequestRow({ request, type, onAccept, onReject, onCancel, colors }) {
  return (
    <Card style={styles.userRow}>
      <Avatar name={request.name} colors={colors} />
      <View style={styles.userInfo}>
        <Text style={[Typography.styles.bodyMedium, { color: colors.text }]}>{request.name}</Text>
        <Text style={[Typography.styles.tiny, { color: colors.textSecondary }]}>{type === 'incoming' ? 'Wants to be friends' : 'Request sent'}</Text>
      </View>
      <View style={styles.reqActions}>
        {type === 'incoming' ? (
          <>
            <TouchableOpacity onPress={() => onAccept(request.request_id)} style={[styles.smBtn, { backgroundColor: colors.success }]}>
              <Feather name="check" size={15} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onReject(request.request_id)} style={[styles.smBtn, { backgroundColor: colors.error }]}>
              <Feather name="x" size={15} color="#fff" />
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity onPress={() => onCancel(request.request_id)} style={[styles.smBtn, { backgroundColor: colors.inputBackground }]}>
            <Feather name="x" size={15} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
    </Card>
  );
}

function SearchRow({ user, onSend, colors, navigation }) {
  const status = user.relationship_status;
  
  const handleProfilePress = () => {
    // Navigate to Me tab first, then to FriendProgress screen within ProfileStack
    navigation.navigate('Me', { screen: 'FriendProgress', params: { userId: user.user_id } });
  };

  return (
    <TouchableOpacity onPress={handleProfilePress} activeOpacity={0.85}>
      <Card style={styles.userRow}>
        <Avatar name={user.name} colors={colors} />
        <View style={styles.userInfo}>
          <Text style={[Typography.styles.bodyMedium, { color: colors.text }]}>{user.name}</Text>
          <Text style={[Typography.styles.tiny, { color: colors.textSecondary }]}>{user.email}</Text>
        </View>
        {status === 'none' && (
          <TouchableOpacity onPress={(e) => { e.stopPropagation(); onSend(user.user_id); }} style={[styles.smBtn, { backgroundColor: colors.primary }]}>
            <Feather name="user-plus" size={15} color="#fff" />
          </TouchableOpacity>
        )}
        {status === 'pending' && (
          <View style={[styles.statusPill, { backgroundColor: colors.warningLight || colors.warning + '18' }]}>
            <Text style={[Typography.styles.tiny, { color: colors.warning }]}>Pending</Text>
          </View>
        )}
        {status === 'friends' && (
          <View style={[styles.statusPill, { backgroundColor: colors.successLight || colors.success + '18' }]}>
            <Text style={[Typography.styles.tiny, { color: colors.success }]}>Friends</Text>
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
}

export default function FriendsScreen({ navigation }) {
  const { colors, isDark } = useTheme();
  const [friends, setFriends] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const loadFriends = useCallback(async () => {
    try {
      const res = await friendService.getFriends();
      setFriends(res.friends || []);
      setIncoming(res.incomingRequests || []);
      setOutgoing(res.outgoingRequests || []);
    } catch (e) { console.warn(e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { loadFriends(); }, [loadFriends]);

  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return; }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await friendService.searchUsers(searchQuery);
        setSearchResults(res.users || []);
      } catch (e) { console.warn(e.message); }
      finally { setSearching(false); }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  async function handleSend(receiverId) {
    try {
      await friendService.sendRequest(receiverId);
      setSearchResults((prev) => prev.map((u) => u.user_id === receiverId ? { ...u, relationship_status: 'pending' } : u));
    } catch (e) { Alert.alert('Error', e.message); }
  }

  async function handleAccept(id) {
    try {
      await friendService.updateRequest(id, 'Accepted');
      loadFriends();
    } catch (e) { Alert.alert('Error', e.message); }
  }

  async function handleReject(id) {
    try {
      await friendService.updateRequest(id, 'Rejected');
      setIncoming((prev) => prev.filter((r) => r.request_id !== id));
    } catch (e) { Alert.alert('Error', e.message); }
  }

  async function handleCancel(id) {
    try {
      await friendService.cancelRequest(id);
      setOutgoing((prev) => prev.filter((r) => r.request_id !== id));
    } catch (e) { Alert.alert('Error', e.message); }
  }

  async function handleRemove(friendUserId) {
    Alert.alert('Remove Friend', 'Remove this friend?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => {
        try {
          await friendService.removeFriend(friendUserId);
          setFriends((prev) => prev.filter((f) => f.user_id !== friendUserId));
        } catch (e) { Alert.alert('Error', e.message); }
      }},
    ]);
  }

  if (loading) return <LoadingSpinner style={{ flex: 1, backgroundColor: colors.background }} />;

  const isSearching = searchQuery.trim().length > 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.topBar}>
        <Text style={[Typography.styles.screenTitle, { color: colors.text }]}>Friends</Text>
      </View>

      {/* Search bar */}
      <View style={[styles.searchBar, { backgroundColor: colors.inputBackground, borderColor: colors.inputBorder }]}>
        <Feather name="search" size={18} color={colors.textTertiary} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search users..."
          placeholderTextColor={colors.inputPlaceholder}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Feather name="x" size={16} color={colors.textTertiary} />
          </TouchableOpacity>
        ) : null}
      </View>

      {isSearching ? (
        <FlatList
          data={searchResults}
          keyExtractor={(item) => String(item.user_id)}
          renderItem={({ item }) => (
            <SearchRow user={item} onSend={handleSend} colors={colors} navigation={navigation} />
          )}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            searching ? null : <EmptyState icon="search" title="No users found" subtitle={`No results for "${searchQuery}"`} />
          }
        />
      ) : (
        <SectionList
          sections={[
            ...(incoming.length > 0 ? [{ title: `Friend Requests (${incoming.length})`, data: incoming, type: 'incoming' }] : []),
            ...(outgoing.length > 0 ? [{ title: 'Sent Requests', data: outgoing, type: 'outgoing' }] : []),
            { title: `My Friends (${friends.length})`, data: friends, type: 'friends' },
          ]}
          keyExtractor={(item, idx) => String(item.user_id || item.request_id || idx)}
          renderItem={({ item, section }) => {
            if (section.type === 'friends') return <FriendRow friend={item} onRemove={handleRemove} colors={colors} />;
            return <RequestRow request={item} type={section.type} onAccept={handleAccept} onReject={handleReject} onCancel={handleCancel} colors={colors} />;
          }}
          renderSectionHeader={({ section }) => (
            <Text style={[Typography.styles.captionMedium, { color: colors.textSecondary, paddingHorizontal: Spacing.screenHorizontal, marginTop: 16, marginBottom: 6 }]}>
              {section.title}
            </Text>
          )}
          contentContainerStyle={[styles.list, { paddingTop: 0 }]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadFriends(); }} tintColor={colors.primary} />}
          ListEmptyComponent={
            <EmptyState icon="users" title="No friends yet" subtitle="Search for users above to send friend requests" />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: { paddingHorizontal: Spacing.screenHorizontal, paddingTop: Spacing.lg, paddingBottom: Spacing.sm },
  searchBar: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.screenHorizontal, borderRadius: Spacing.radius.md, borderWidth: 1.5, paddingHorizontal: 12, paddingVertical: 10, gap: 8, marginBottom: 8 },
  searchInput: { flex: 1, fontSize: 15 },
  list: { paddingHorizontal: Spacing.screenHorizontal, paddingBottom: 32 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: Spacing.sm },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  userInfo: { flex: 1 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  reqActions: { flexDirection: 'row', gap: 6 },
  smBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Spacing.radius.round },
});
