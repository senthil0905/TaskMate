import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Switch, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { userService } from '../services/userService';
import { Typography, Spacing } from '../theme';

const THEME_OPTIONS = [
  { key: 'light', label: 'Light', icon: 'sun' },
  { key: 'dark', label: 'Dark', icon: 'moon' },
  { key: 'system', label: 'System', icon: 'monitor' },
];

function ToggleRow({ label, subtitle, value, onValueChange, colors }) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleInfo}>
        <Text style={[Typography.styles.bodyMedium, { color: colors.text }]}>{label}</Text>
        {subtitle && (
          <Text style={[Typography.styles.tiny, { color: colors.textSecondary }]}>{subtitle}</Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor="#ffffff"
      />
    </View>
  );
}

export default function SettingsScreen() {
  const { colors, isDark, themeMode, setTheme } = useTheme();
  const [settings, setSettings] = useState({
    notif_friend_requests: true,
    notif_task_updates: true,
    notif_habit_reminders: true,
    notif_general: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    try {
      const res = await userService.getSettings();
      if (res.settings) setSettings(res.settings);
    } catch (e) { console.warn(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadSettings(); }, [loadSettings]);

  async function handleToggle(key, value) {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    setSaving(true);
    try {
      await userService.updateSettings(updated);
    } catch (e) {
      setSettings(settings); // revert
      Alert.alert('Error', e.message);
    } finally { setSaving(false); }
  }

  if (loading) return <LoadingSpinner style={{ flex: 1, backgroundColor: colors.background }} />;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={[Typography.styles.screenTitle, { color: colors.text, marginBottom: Spacing.xl }]}>
          Settings
        </Text>

        {/* Appearance */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>APPEARANCE</Text>
        <Card style={styles.card}>
          <Text style={[Typography.styles.bodyMedium, { color: colors.text, marginBottom: 12 }]}>Theme</Text>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                onPress={() => setTheme(opt.key)}
                style={[
                  styles.themeBtn,
                  {
                    backgroundColor: themeMode === opt.key ? colors.primary : colors.inputBackground,
                    borderColor: themeMode === opt.key ? colors.primary : colors.border,
                  },
                ]}
              >
                <Feather
                  name={opt.icon}
                  size={18}
                  color={themeMode === opt.key ? '#fff' : colors.textSecondary}
                />
                <Text
                  style={[
                    Typography.styles.captionMedium,
                    { color: themeMode === opt.key ? '#fff' : colors.textSecondary },
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Notifications */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>NOTIFICATIONS</Text>
        <Card style={styles.card}>
          <ToggleRow
            label="Friend Requests"
            subtitle="When someone sends you a friend request"
            value={!!settings.notif_friend_requests}
            onValueChange={(v) => handleToggle('notif_friend_requests', v)}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <ToggleRow
            label="Task Updates"
            subtitle="Reminders about upcoming due dates"
            value={!!settings.notif_task_updates}
            onValueChange={(v) => handleToggle('notif_task_updates', v)}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <ToggleRow
            label="Habit Reminders"
            subtitle="Daily reminders for unchecked habits"
            value={!!settings.notif_habit_reminders}
            onValueChange={(v) => handleToggle('notif_habit_reminders', v)}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <ToggleRow
            label="General Notifications"
            subtitle="System announcements and updates"
            value={!!settings.notif_general}
            onValueChange={(v) => handleToggle('notif_general', v)}
            colors={colors}
          />
        </Card>

        {/* About */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>ABOUT</Text>
        <Card style={styles.card}>
          <View style={styles.aboutRow}>
            <Text style={[Typography.styles.body, { color: colors.textSecondary }]}>App Version</Text>
            <Text style={[Typography.styles.body, { color: colors.text }]}>1.0.0</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <View style={styles.aboutRow}>
            <Text style={[Typography.styles.body, { color: colors.textSecondary }]}>Platform</Text>
            <Text style={[Typography.styles.body, { color: colors.text }]}>React Native · Expo</Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.screenHorizontal, paddingBottom: 40, paddingTop: Spacing.lg },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 8, marginTop: 4 },
  card: { marginBottom: Spacing.lg },
  themeRow: { flexDirection: 'row', gap: 8 },
  themeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: Spacing.radius.md, borderWidth: 1.5 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  toggleInfo: { flex: 1, paddingRight: 8 },
  divider: { height: 1, marginVertical: 2 },
  aboutRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
});
