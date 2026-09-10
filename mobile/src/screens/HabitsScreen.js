import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Modal, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { habitService } from '../services/habitService';
import { Typography, Spacing } from '../theme';
import { todayString } from '../utils/dateHelpers';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function HabitCard({ habit, onCheck, onEdit, onDelete, colors }) {
  const checked = habit.checked_today;
  const progress = habit.current_streak || 0;
  const target = habit.target_days_per_week || 7;
  const pct = Math.min((progress / target) * 100, 100);

  return (
    <Card style={styles.habitCard}>
      <View style={styles.habitHeader}>
        <View style={styles.habitInfo}>
          <Text style={[Typography.styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
            {habit.habit_name}
          </Text>
          {habit.description ? (
            <Text style={[Typography.styles.tiny, { color: colors.textSecondary }]} numberOfLines={1}>
              {habit.description}
            </Text>
          ) : null}
        </View>
        <View style={styles.habitActions}>
          <TouchableOpacity onPress={() => onEdit(habit)} style={styles.iconBtn}>
            <Feather name="edit-2" size={15} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onDelete(habit.habit_id)} style={styles.iconBtn}>
            <Feather name="trash-2" size={15} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Progress bar */}
      <View style={[styles.progressBg, { backgroundColor: colors.border }]}>
        <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: colors.primary }]} />
      </View>
      <Text style={[Typography.styles.tiny, { color: colors.textSecondary, marginBottom: 12 }]}>
        🔥 {progress} day streak · {target} days/week target
      </Text>

      {/* Check-in button */}
      <TouchableOpacity
        onPress={() => !checked && onCheck(habit.habit_id)}
        disabled={checked}
        style={[
          styles.checkBtn,
          {
            backgroundColor: checked ? colors.successLight || colors.success + '18' : colors.primaryGhost,
            borderColor: checked ? colors.success : colors.primary,
          },
        ]}
      >
        <Feather
          name={checked ? 'check-circle' : 'circle'}
          size={18}
          color={checked ? colors.success : colors.primary}
        />
        <Text style={[Typography.styles.captionMedium, { color: checked ? colors.success : colors.primary }]}>
          {checked ? 'Done today ✓' : 'Check in for today'}
        </Text>
      </TouchableOpacity>
    </Card>
  );
}

function HabitModal({ visible, onClose, onSave, initial, colors }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [target, setTarget] = useState('7');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial) {
      setName(initial.habit_name || '');
      setDescription(initial.description || '');
      setTarget(String(initial.target_days_per_week || 7));
    } else {
      setName(''); setDescription(''); setTarget('7');
    }
  }, [initial, visible]);

  async function handleSave() {
    if (!name.trim()) { Alert.alert('Validation', 'Habit name is required'); return; }
    setSaving(true);
    await onSave({ habit_name: name.trim(), description: description.trim(), target_days_per_week: parseInt(target) || 7 });
    setSaving(false);
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.modal, { backgroundColor: colors.surface }]}>
        <View style={styles.modalHeader}>
          <Text style={[Typography.styles.cardTitle, { color: colors.text }]}>
            {initial ? 'Edit Habit' : 'New Habit'}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Feather name="x" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
        <Input label="Habit Name *" value={name} onChangeText={setName} placeholder="e.g. Morning Run" autoCapitalize="words" />
        <Input label="Description" value={description} onChangeText={setDescription} placeholder="Optional..." multiline numberOfLines={2} />
        <Input
          label="Target Days per Week (1–7)"
          value={target}
          onChangeText={setTarget}
          keyboardType="number-pad"
          placeholder="7"
        />
        <Button title={initial ? 'Save Changes' : 'Create Habit'} onPress={handleSave} loading={saving} style={{ marginTop: 8 }} />
      </View>
    </Modal>
  );
}

export default function HabitsScreen() {
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);

  const loadHabits = useCallback(async () => {
    try {
      const res = await habitService.getHabits(user.user_id);
      setHabits(res.habits || []);
    } catch (e) { console.warn(e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }, [user]);

  useEffect(() => { loadHabits(); }, [loadHabits]);

  async function handleCheck(id) {
    try {
      await habitService.checkHabit(id, user.user_id);
      setHabits((prev) => prev.map((h) => h.habit_id === id ? { ...h, checked_today: true, current_streak: (h.current_streak || 0) + 1 } : h));
    } catch (e) { Alert.alert('Error', e.message); }
  }

  async function handleSave(data) {
    try {
      if (editingHabit) {
        await habitService.updateHabit(editingHabit.habit_id, data);
      } else {
        await habitService.createHabit({ ...data, user_id: user.user_id });
      }
      setModalVisible(false);
      setEditingHabit(null);
      loadHabits();
    } catch (e) { Alert.alert('Error', e.message); }
  }

  async function handleDelete(id) {
    Alert.alert('Delete Habit', 'This will remove the habit and its history.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await habitService.deleteHabit(id);
          setHabits((prev) => prev.filter((h) => h.habit_id !== id));
        } catch (e) { Alert.alert('Error', e.message); }
      }},
    ]);
  }

  if (loading) return <LoadingSpinner style={{ flex: 1, backgroundColor: colors.background }} />;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.topBar}>
        <Text style={[Typography.styles.screenTitle, { color: colors.text }]}>Habits</Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={() => { setEditingHabit(null); setModalVisible(true); }}
        >
          <Feather name="plus" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={habits}
        keyExtractor={(item) => String(item.habit_id)}
        renderItem={({ item }) => (
          <HabitCard
            habit={item}
            onCheck={handleCheck}
            onEdit={(h) => { setEditingHabit(h); setModalVisible(true); }}
            onDelete={handleDelete}
            colors={colors}
          />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadHabits(); }} tintColor={colors.primary} />}
        ListEmptyComponent={
          <EmptyState icon="activity" title="No habits yet" subtitle="Build positive routines. Tap + to get started." />
        }
      />

      <HabitModal
        visible={modalVisible}
        onClose={() => { setModalVisible(false); setEditingHabit(null); }}
        onSave={handleSave}
        initial={editingHabit}
        colors={colors}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.screenHorizontal, paddingTop: Spacing.lg, paddingBottom: Spacing.md },
  addBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: Spacing.screenHorizontal, paddingBottom: 32 },
  habitCard: { marginBottom: Spacing.md },
  habitHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  habitInfo: { flex: 1 },
  habitActions: { flexDirection: 'row', gap: 4, marginLeft: 8 },
  iconBtn: { padding: 4 },
  progressBg: { height: 4, borderRadius: 2, marginBottom: 4 },
  progressFill: { height: 4, borderRadius: 2 },
  checkBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 14, borderRadius: Spacing.radius.md, borderWidth: 1.5 },
  modal: { flex: 1, padding: 24, paddingTop: 32 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
});
