import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Alert, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { userService } from '../services/userService';
import { Typography, Spacing } from '../theme';
import { formatDate } from '../utils/dateHelpers';

function Avatar({ name, size = 80, colors }) {
  const initials = name
    ? name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : '?';
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary }]}>
      <Text style={{ fontSize: size * 0.38, fontWeight: '800', color: '#fff' }}>{initials}</Text>
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user: cachedUser, updateCachedUser, logout } = useAuth();
  const { colors, isDark } = useTheme();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [passModal, setPassModal] = useState(false);

  // Edit form
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editBio, setEditBio] = useState('');
  const [saving, setSaving] = useState(false);

  // Password form
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      const res = await userService.getProfile();
      setProfile(res.user);
    } catch (e) { console.warn(e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  function openEdit() {
    setEditName(profile?.name || '');
    setEditEmail(profile?.email || '');
    setEditBio(profile?.bio || '');
    setEditModal(true);
  }

  async function handleSaveProfile() {
    if (!editName.trim()) { Alert.alert('Validation', 'Name is required'); return; }
    setSaving(true);
    try {
      await userService.updateProfile({ name: editName.trim(), email: editEmail.trim(), bio: editBio.trim() });
      await updateCachedUser({ name: editName.trim(), email: editEmail.trim() });
      setProfile((p) => ({ ...p, name: editName, email: editEmail, bio: editBio }));
      setEditModal(false);
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setSaving(false); }
  }

  async function handleChangePassword() {
    if (!currentPass || !newPass) { Alert.alert('Validation', 'All password fields are required'); return; }
    if (newPass.length < 6) { Alert.alert('Validation', 'New password must be at least 6 characters'); return; }
    if (newPass !== confirmPass) { Alert.alert('Validation', 'Passwords do not match'); return; }
    setChangingPass(true);
    try {
      await userService.updatePassword(currentPass, newPass);
      Alert.alert('Success', 'Password changed successfully');
      setPassModal(false);
      setCurrentPass(''); setNewPass(''); setConfirmPass('');
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setChangingPass(false); }
  }

  async function handleDeleteAccount() {
    Alert.alert('Delete Account', 'This is permanent and cannot be undone. All your data will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete Forever', style: 'destructive', onPress: async () => {
        try {
          await userService.deleteAccount();
          await logout();
        } catch (e) { Alert.alert('Error', e.message); }
      }},
    ]);
  }

  async function handleLogout() {
    try {
      console.log('Sign out button pressed');
      await logout();
      console.log('Logout successful');
    } catch (e) {
      console.error('Logout error:', e);
      Alert.alert('Error', 'Failed to sign out. Please try again.');
    }
  }

  if (loading) return <LoadingSpinner style={{ flex: 1, backgroundColor: colors.background }} />;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadProfile(); }} tintColor={colors.primary} />}
      >
        {/* Profile header */}
        <View style={styles.profileHeader}>
          <Avatar name={profile?.name} colors={colors} />
          <Text style={[Typography.styles.screenTitle, { color: colors.text, marginTop: 14 }]}>
            {profile?.name || cachedUser?.name}
          </Text>
          <Text style={[Typography.styles.caption, { color: colors.textSecondary }]}>
            {profile?.email || cachedUser?.email}
          </Text>
          {profile?.bio ? (
            <Text style={[Typography.styles.body, { color: colors.text, textAlign: 'center', marginTop: 8 }]}>
              {profile.bio}
            </Text>
          ) : null}
          <Text style={[Typography.styles.tiny, { color: colors.textTertiary, marginTop: 6 }]}>
            Member since {formatDate(profile?.created_at)}
          </Text>
        </View>

        {/* Actions */}
        <Card style={styles.section}>
          <TouchableOpacity style={styles.menuItem} onPress={openEdit}>
            <View style={[styles.menuIcon, { backgroundColor: colors.primaryGhost }]}>
              <Feather name="edit-3" size={18} color={colors.primary} />
            </View>
            <Text style={[Typography.styles.bodyMedium, { color: colors.text, flex: 1 }]}>Edit Profile</Text>
            <Feather name="chevron-right" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <TouchableOpacity style={styles.menuItem} onPress={() => setPassModal(true)}>
            <View style={[styles.menuIcon, { backgroundColor: colors.primaryGhost }]}>
              <Feather name="lock" size={18} color={colors.primary} />
            </View>
            <Text style={[Typography.styles.bodyMedium, { color: colors.text, flex: 1 }]}>Change Password</Text>
            <Feather name="chevron-right" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Settings')}>
            <View style={[styles.menuIcon, { backgroundColor: colors.primaryGhost }]}>
              <Feather name="settings" size={18} color={colors.primary} />
            </View>
            <Text style={[Typography.styles.bodyMedium, { color: colors.text, flex: 1 }]}>Settings</Text>
            <Feather name="chevron-right" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        </Card>

        <Button title="Sign Out" variant="secondary" onPress={handleLogout} style={styles.logoutBtn} />
        <Button title="Delete Account" variant="danger" onPress={handleDeleteAccount} style={styles.deleteBtn} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setEditModal(false)}>
        <View style={[styles.modal, { backgroundColor: colors.surface }]}>
          <View style={styles.modalHeader}>
            <Text style={[Typography.styles.cardTitle, { color: colors.text }]}>Edit Profile</Text>
            <TouchableOpacity onPress={() => setEditModal(false)}>
              <Feather name="x" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <Input label="Name" value={editName} onChangeText={setEditName} autoCapitalize="words" />
          <Input label="Email" value={editEmail} onChangeText={setEditEmail} keyboardType="email-address" />
          <Input label="Bio" value={editBio} onChangeText={setEditBio} placeholder="Tell something about yourself..." multiline numberOfLines={3} />
          <Button title="Save Changes" onPress={handleSaveProfile} loading={saving} style={{ marginTop: 8 }} />
        </View>
      </Modal>

      {/* Change Password Modal */}
      <Modal visible={passModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setPassModal(false)}>
        <View style={[styles.modal, { backgroundColor: colors.surface }]}>
          <View style={styles.modalHeader}>
            <Text style={[Typography.styles.cardTitle, { color: colors.text }]}>Change Password</Text>
            <TouchableOpacity onPress={() => setPassModal(false)}>
              <Feather name="x" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <Input label="Current Password" value={currentPass} onChangeText={setCurrentPass} secureTextEntry />
          <Input label="New Password" value={newPass} onChangeText={setNewPass} secureTextEntry />
          <Input label="Confirm New Password" value={confirmPass} onChangeText={setConfirmPass} secureTextEntry />
          <Button title="Update Password" onPress={handleChangePassword} loading={changingPass} style={{ marginTop: 8 }} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.screenHorizontal, paddingBottom: 40, paddingTop: Spacing.lg },
  profileHeader: { alignItems: 'center', paddingBottom: Spacing.xxl },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  section: { marginBottom: Spacing.lg },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 14 },
  menuIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, marginLeft: 52 },
  logoutBtn: { marginBottom: 12 },
  deleteBtn: { marginBottom: 20 },
  modal: { flex: 1, padding: 24, paddingTop: 32 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
});
