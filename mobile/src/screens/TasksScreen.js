import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Modal, Alert, TextInput, Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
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
import { taskService } from '../services/taskService';
import { Typography, Spacing } from '../theme';
import { formatDate, isOverdue } from '../utils/dateHelpers';

const PRIORITIES = ['low', 'medium', 'high'];
const PRIORITY_COLORS = { high: '#EF4444', medium: '#F59E0B', low: '#10B981' };

const FILTER_TABS = ['All', 'Pending', 'Completed'];

function TaskItem({ task, onToggle, onEdit, onDelete, colors }) {
  const done = task.status === 'completed';
  const overdue = !done && isOverdue(task.due_date);
  const pc = PRIORITY_COLORS[task.priority] || colors.primary;
  const isOwner = task.is_owner || (task.user_id !== undefined && task.user_id === null);
  const ownerName = task.owner_name;

  return (
    <Card style={styles.taskItem}>
      <View style={styles.taskRow}>
        <TouchableOpacity onPress={() => onToggle(task.task_id)} style={styles.checkbox}>
          <View
            style={[
              styles.checkCircle,
              {
                borderColor: done ? colors.success : colors.border,
                backgroundColor: done ? colors.success : 'transparent',
              },
            ]}
          >
            {done && <Feather name="check" size={12} color="#fff" />}
          </View>
        </TouchableOpacity>
        <View style={styles.taskBody}>
          <Text
            style={[
              Typography.styles.bodyMedium,
              { color: done ? colors.textTertiary : colors.text },
              done && styles.strikethrough,
            ]}
            numberOfLines={2}
          >
            {task.title}
          </Text>
          {task.description ? (
            <Text style={[Typography.styles.tiny, { color: colors.textSecondary }]} numberOfLines={1}>
              {task.description}
            </Text>
          ) : null}
          <View style={styles.metaRow}>
            <View style={[styles.priorityPill, { backgroundColor: pc + '18' }]}>
              <Text style={[Typography.styles.tiny, { color: pc, fontWeight: '600' }]}>
                {task.priority || 'normal'}
              </Text>
            </View>
            {task.due_date && (
              <Text style={[Typography.styles.tiny, { color: overdue ? colors.error : colors.textSecondary }]}>
                {overdue ? '⚠ ' : '📅 '}{formatDate(task.due_date)}
              </Text>
            )}
            {!task.is_owner && task.owner_name && (
              <Text style={[Typography.styles.tiny, { color: colors.textSecondary, marginLeft: 8 }]}>
                👤 {task.owner_name}
              </Text>
            )}
          </View>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => onEdit(task)} style={styles.actionBtn}>
            <Feather name="edit-2" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onDelete(task.task_id)} style={styles.actionBtn}>
            <Feather name="trash-2" size={16} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );
}

function TaskModal({ visible, onClose, onSave, initial, colors }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial) {
      setTitle(initial.title || '');
      setDescription(initial.description || '');
      setPriority(initial.priority || 'medium');
      setDueDate(initial.due_date ? initial.due_date.split('T')[0] : '');
    } else {
      setTitle(''); setDescription(''); setPriority('medium'); setDueDate('');
    }
  }, [initial, visible]);

  async function handleSave() {
    if (!title.trim()) { Alert.alert('Validation', 'Title is required'); return; }
    setSaving(true);
    await onSave({ title: title.trim(), description: description.trim(), priority, due_date: dueDate || null });
    setSaving(false);
  }

  function onDateChange({ nativeEvent }) {
    if (nativeEvent.timestamp !== undefined) {
      const date = new Date(nativeEvent.timestamp);
      setDueDate(date.toISOString().split('T')[0]);
      setShowDatePicker(false);
    } else {
      setShowDatePicker(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.modalContainer, { backgroundColor: colors.surface }]}>
        <View style={styles.modalHeader}>
          <Text style={[Typography.styles.cardTitle, { color: colors.text }]}>
            {initial ? 'Edit Task' : 'New Task'}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Feather name="x" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
        <Input label="Title *" value={title} onChangeText={setTitle} placeholder="What needs to be done?" />
        <Input label="Description" value={description} onChangeText={setDescription} placeholder="Optional details..." multiline numberOfLines={3} />
        <Text style={[Typography.styles.captionMedium, { color: colors.textSecondary, marginBottom: 8 }]}>Priority</Text>
        <View style={styles.priorityRow}>
          {PRIORITIES.map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPriority(p)}
              style={[
                styles.priorityBtn,
                {
                  backgroundColor: priority === p ? PRIORITY_COLORS[p] : colors.inputBackground,
                  borderColor: PRIORITY_COLORS[p],
                  borderWidth: 1.5,
                },
              ]}
            >
              <Text style={[Typography.styles.captionMedium, { color: priority === p ? '#fff' : PRIORITY_COLORS[p] }]}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.datePickerRow}>
          <Text style={[Typography.styles.captionMedium, { color: colors.textSecondary, marginBottom: 8 }]}>Due Date</Text>
          <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateInput}>
            <Text style={[Typography.styles.body, { color: dueDate ? colors.text : colors.textTertiary }]}>
              {dueDate ? dueDate : 'Select date'}
            </Text>
            <Feather name="calendar" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>
        {showDatePicker && (
          <DateTimePicker
            value={dueDate ? new Date(dueDate) : new Date()}
            mode="date"
            is24Hour={true}
            display="default"
            onChange={({ nativeEvent }) => {
              if (nativeEvent.timestamp !== undefined) {
                const date = new Date(nativeEvent.timestamp);
                setDueDate(date.toISOString().split('T')[0]);
                setShowDatePicker(false);
              } else {
                setShowDatePicker(false);
              }
            }}
            minimumDate={new Date(2020, 0, 1)}
            maximumDate={new Date(2099, 11, 31)}
            testID="dateTimePicker"
          />
        )}
        <Button title={initial ? 'Save Changes' : 'Create Task'} onPress={handleSave} loading={saving} style={{ marginTop: 8 }} />
      </View>
    </Modal>
  );
}

export default function TasksScreen() {
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('All');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const loadTasks = useCallback(async () => {
    try {
      const res = await taskService.getTasks(user.user_id);
      setTasks(res.tasks || []);
    } catch (e) { console.warn(e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }, [user]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const filtered = tasks.filter((t) => {
    if (filter === 'Pending') return t.status !== 'completed';
    if (filter === 'Completed') return t.status === 'completed';
    return true;
  });

  async function handleSave(data) {
    try {
      if (editingTask) {
        await taskService.updateTask(editingTask.task_id, data);
      } else {
        await taskService.createTask({ ...data, user_id: user.user_id });
      }
      setModalVisible(false);
      setEditingTask(null);
      loadTasks();
    } catch (e) { Alert.alert('Error', e.message); }
  }

  async function handleToggle(id) {
    try {
      // Find the task to check ownership
      const task = tasks.find(t => t.task_id === id);
      if (!task) {
        Alert.alert('Error', 'Task not found');
        return;
      }
      
      // Check if the task belongs to the current user
      if (task.user_id !== user.user_id) {
        Alert.alert('Not Allowed', 'You can only complete your own tasks');
        return;
      }
      
      await taskService.toggleStatus(id);
      setTasks((prev) => prev.map((t) => t.task_id === id
        ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t));
    } catch (e) { Alert.alert('Error', e.message); }
  }

  async function handleDelete(id) {
    const task = tasks.find(t => t.task_id === id);
    if (!task) {
      Alert.alert('Error', 'Task not found');
      return;
    }
    
    if (task.user_id !== user.user_id) {
      Alert.alert('Not Allowed', 'You can only delete your own tasks');
      return;
    }
    
    Alert.alert('Delete Task', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await taskService.deleteTask(id);
          setTasks((prev) => prev.filter((t) => t.task_id !== id));
        } catch (e) { Alert.alert('Error', e.message); }
      }},
    ]);
  }

  if (loading) return <LoadingSpinner style={{ flex: 1, backgroundColor: colors.background }} />;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.topBar}>
        <Text style={[Typography.styles.screenTitle, { color: colors.text }]}>Tasks</Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={() => { setEditingTask(null); setModalVisible(true); }}
        >
          <Feather name="plus" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Filter tabs */}
      <View style={styles.tabs}>
        {FILTER_TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setFilter(tab)}
            style={[styles.tab, filter === tab && { backgroundColor: colors.primary, borderColor: colors.primary }, { borderColor: colors.border }]}
          >
            <Text style={[Typography.styles.captionMedium, { color: filter === tab ? '#fff' : colors.textSecondary }]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.task_id)}
        renderItem={({ item }) => {
          const isOwner = item.user_id === user.user_id;
          return (
            <TaskItem
              task={item}
              onToggle={handleToggle}
              onEdit={isOwner ? (t) => { setEditingTask(t); setModalVisible(true); } : () => Alert.alert('Not Allowed', 'You can only edit your own tasks')}
              onDelete={handleDelete}
              colors={colors}
            />
          );
        }}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadTasks(); }} tintColor={colors.primary} />}
        ListEmptyComponent={
          <EmptyState icon="check-square" title="No tasks yet" subtitle="Tap + to create your first task" />
        }
      />

      <TaskModal
        visible={modalVisible}
        onClose={() => { setModalVisible(false); setEditingTask(null); }}
        onSave={handleSave}
        initial={editingTask}
        colors={colors}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.screenHorizontal, paddingTop: Spacing.lg, paddingBottom: Spacing.md },
  addBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', paddingHorizontal: Spacing.screenHorizontal, gap: 8, marginBottom: Spacing.md },
  tab: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: Spacing.radius.round, borderWidth: 1.5 },
  list: { paddingHorizontal: Spacing.screenHorizontal, paddingBottom: 32 },
  taskItem: { marginBottom: Spacing.sm, padding: Spacing.md },
  taskRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  checkbox: { paddingTop: 2 },
  checkCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  taskBody: { flex: 1 },
  strikethrough: { textDecorationLine: 'line-through' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  priorityPill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  actions: { gap: 4 },
  actionBtn: { padding: 4 },
  modalContainer: { flex: 1, padding: 24, paddingTop: 32 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  priorityRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  priorityBtn: { flex: 1, paddingVertical: 10, borderRadius: Spacing.radius.md, alignItems: 'center' },
  datePickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  dateInput: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 12, borderWidth: 1, borderColor: '#333', borderRadius: 8, backgroundColor: '#1a1a1a' },
  androidDatePicker: { padding: 16 },
});
