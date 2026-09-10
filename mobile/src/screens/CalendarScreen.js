import React, { useState, useCallback } from "react";
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, RefreshControl,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import Card from "../components/common/Card";
import { calendarService } from "../services/calendarService";
import { Typography, Spacing } from "../theme";

function toISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAY_LABELS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function MonthCalendar({ year, month, selectedDate, onSelect, colors }) {
  const today = toISO(new Date());
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <View>
      <View style={styles.dayLabelRow}>
        {DAY_LABELS.map((d) => (
          <Text key={d} style={[styles.dayLabel, { color: colors.textSecondary }]}>{d}</Text>
        ))}
      </View>
      {Array.from({ length: cells.length / 7 }, (_, wi) => (
        <View key={wi} style={styles.weekRow}>
          {cells.slice(wi * 7, wi * 7 + 7).map((day, di) => {
            if (!day) return <View key={di} style={styles.dayCell} />;
            const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isSel = iso === selectedDate;
            const isToday = iso === today;
            return (
              <TouchableOpacity
                key={di}
                style={[styles.dayCell, isSel && { backgroundColor: colors.primary, borderRadius: 20 }, !isSel && isToday && { borderWidth: 1.5, borderRadius: 20, borderColor: colors.primary }]}
                onPress={() => onSelect(iso)}
                activeOpacity={0.75}
              >
                <Text style={[styles.dayNum, { color: isSel ? "#fff" : isToday ? colors.primary : colors.text }]}>{day}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export default function CalendarScreen() {
  const { colors, isDark } = useTheme();
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(toISO(today));
  const [dayData, setDayData] = useState(null);
  const [dayLoading, setDayLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteDeleting, setNoteDeleting] = useState(false);
  const [msgText, setMsgText] = useState("");
  const [msgSending, setMsgSending] = useState(false);

  const loadDay = useCallback(async (date) => {
    setDayLoading(true);
    try {
      const res = await calendarService.getDateData(date);
      if (res.success) { setDayData(res); setNoteText(res.personalNote || ""); }
    } catch (e) { console.warn("Calendar:", e.message); }
    finally { setDayLoading(false); setRefreshing(false); }
  }, []);

  useFocusEffect(useCallback(() => { loadDay(selectedDate); }, [selectedDate, loadDay]));

  function handleSelectDate(iso) { setSelectedDate(iso); setDayData(null); setMsgText(""); loadDay(iso); }
  function prevMonth() { if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); } else setViewMonth(m => m - 1); }
  function nextMonth() { if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); } else setViewMonth(m => m + 1); }

  async function handleSaveNote() {
    if (!noteText.trim()) return;
    setNoteSaving(true);
    try { await calendarService.saveNote(selectedDate, noteText.trim()); await loadDay(selectedDate); }
    catch (e) { Alert.alert("Error", e.message || "Could not save note"); }
    finally { setNoteSaving(false); }
  }

  async function handleDeleteNote() {
    Alert.alert("Delete Note", "Remove your note for this day?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        setNoteDeleting(true);
        try { await calendarService.deleteNote(selectedDate); setNoteText(""); setDayData(p => p ? { ...p, personalNote: "" } : p); }
        catch (e) { Alert.alert("Error", e.message || "Could not delete note"); }
        finally { setNoteDeleting(false); }
      }},
    ]);
  }

  async function handlePostMessage() {
    const t = msgText.trim(); if (!t) return;
    setMsgSending(true);
    try { await calendarService.postDiscussion(selectedDate, t); setMsgText(""); await loadDay(selectedDate); }
    catch (e) { Alert.alert("Error", e.message || "Could not post message"); }
    finally { setMsgSending(false); }
  }

  const friendNotes = dayData?.friendNotes || [];
  const discussions = dayData?.discussions || [];
  const hasNote = (dayData?.personalNote || "").length > 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={80}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadDay(selectedDate); }} tintColor={colors.primary} />}>

          <Text style={[Typography.styles.screenTitle, { color: colors.text, paddingTop: Spacing.lg }]}>Calendar</Text>

          {/* Month navigator */}
          <Card style={styles.calCard}>
            <View style={styles.monthNav}>
              <TouchableOpacity onPress={prevMonth} style={styles.navBtn}><Feather name="chevron-left" size={22} color={colors.text} /></TouchableOpacity>
              <Text style={[Typography.styles.cardTitle, { color: colors.text }]}>{MONTH_NAMES[viewMonth]} {viewYear}</Text>
              <TouchableOpacity onPress={nextMonth} style={styles.navBtn}><Feather name="chevron-right" size={22} color={colors.text} /></TouchableOpacity>
            </View>
            <MonthCalendar year={viewYear} month={viewMonth} selectedDate={selectedDate} onSelect={handleSelectDate} colors={colors} />
          </Card>

          <Text style={[Typography.styles.sectionTitle, { color: colors.text, marginBottom: Spacing.md }]}>
            {new Date(selectedDate + "T00:00:00").toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </Text>

          {dayLoading && !refreshing ? (
            <ActivityIndicator color={colors.primary} style={{ marginVertical: Spacing.xl }} />
          ) : (
            <>
              {/* Personal note */}
              <Text style={[Typography.styles.label, { color: colors.textSecondary, marginBottom: Spacing.sm }]}>MY NOTE</Text>
              <Card style={styles.section}>
                <TextInput value={noteText} onChangeText={setNoteText} placeholder="Add a personal note for this day…"
                  placeholderTextColor={colors.textTertiary} multiline
                  style={[styles.noteInput, { color: colors.text, borderColor: colors.border }]} />
                <View style={styles.noteActions}>
                  {hasNote && (
                    <TouchableOpacity onPress={handleDeleteNote} disabled={noteDeleting}
                      style={[styles.smallBtn, { backgroundColor: colors.error + "18" }]}>
                      {noteDeleting ? <ActivityIndicator size="small" color={colors.error} /> :
                        <Text style={[Typography.styles.captionMedium, { color: colors.error }]}>Delete</Text>}
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity onPress={handleSaveNote} disabled={noteSaving || !noteText.trim()}
                    style={[styles.smallBtn, { backgroundColor: noteText.trim() ? colors.primary : colors.border }]}>
                    {noteSaving ? <ActivityIndicator size="small" color="#fff" /> :
                      <Text style={[Typography.styles.captionMedium, { color: "#fff" }]}>Save</Text>}
                  </TouchableOpacity>
                </View>
              </Card>

              {/* Friends notes */}
              <Text style={[Typography.styles.label, { color: colors.textSecondary, marginBottom: Spacing.sm }]}>FRIENDS' NOTES</Text>
              {friendNotes.length === 0 ? (
                <Card style={styles.section}>
                  <Text style={[Typography.styles.body, { color: colors.textTertiary, textAlign: "center", paddingVertical: Spacing.sm }]}>No friend notes for this day</Text>
                </Card>
              ) : friendNotes.map((fn, idx) => (
                <Card key={idx} style={styles.section}>
                  <View style={styles.friendRow}>
                    <View style={[styles.avatar, { backgroundColor: colors.primary + "30" }]}>
                      <Text style={[Typography.styles.bodyMedium, { color: colors.primary }]}>{fn.avatar}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={styles.friendMeta}>
                        <Text style={[Typography.styles.captionMedium, { color: colors.text }]}>{fn.name}</Text>
                        <Text style={[Typography.styles.tiny, { color: colors.textTertiary }]}>{fn.time}</Text>
                      </View>
                      <Text style={[Typography.styles.body, { color: colors.textSecondary, marginTop: 2 }]}>{fn.note}</Text>
                    </View>
                  </View>
                </Card>
              ))}

              {/* Discussions */}
              <Text style={[Typography.styles.label, { color: colors.textSecondary, marginBottom: Spacing.sm }]}>DISCUSSIONS</Text>
              {discussions.length === 0 ? (
                <Card style={styles.section}>
                  <Text style={[Typography.styles.body, { color: colors.textTertiary, textAlign: "center", paddingVertical: Spacing.sm }]}>No messages yet — start the conversation!</Text>
                </Card>
              ) : discussions.map((msg, idx) => {
                const isMe = msg.sender === "You";
                return (
                  <View key={idx} style={[styles.bubble, isMe ? styles.bubbleRight : styles.bubbleLeft]}>
                    {!isMe && (
                      <View style={[styles.avatar, { backgroundColor: colors.info + "30", marginRight: Spacing.sm }]}>
                        <Text style={[Typography.styles.tiny, { color: colors.info, fontWeight: "700" }]}>{msg.avatar}</Text>
                      </View>
                    )}
                    <View style={{ maxWidth: "75%" }}>
                      {!isMe && <Text style={[Typography.styles.tiny, { color: colors.textSecondary, marginBottom: 2 }]}>{msg.sender}</Text>}
                      <View style={[styles.bubbleBody, { backgroundColor: isMe ? colors.primary : colors.card, borderColor: colors.border }]}>
                        <Text style={[Typography.styles.body, { color: isMe ? "#fff" : colors.text }]}>{msg.message}</Text>
                      </View>
                      <Text style={[Typography.styles.tiny, { color: colors.textTertiary, marginTop: 2, textAlign: isMe ? "right" : "left" }]}>{msg.time}</Text>
                    </View>
                  </View>
                );
              })}

              {/* Message input */}
              <Card style={[styles.section, styles.msgRow]}>
                <TextInput value={msgText} onChangeText={setMsgText} placeholder="Write a message…"
                  placeholderTextColor={colors.textTertiary}
                  style={[styles.msgInput, { color: colors.text }]}
                  onSubmitEditing={handlePostMessage} returnKeyType="send" blurOnSubmit={false} />
                <TouchableOpacity onPress={handlePostMessage} disabled={msgSending || !msgText.trim()}
                  style={[styles.sendBtn, { backgroundColor: msgText.trim() ? colors.primary : colors.border }]}>
                  {msgSending ? <ActivityIndicator size="small" color="#fff" /> : <Feather name="send" size={18} color="#fff" />}
                </TouchableOpacity>
              </Card>
            </>
          )}

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.screenHorizontal },
  calCard: { marginBottom: Spacing.xl, marginTop: Spacing.md },
  monthNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: Spacing.md },
  navBtn: { padding: Spacing.sm },
  dayLabelRow: { flexDirection: "row", marginBottom: Spacing.xs },
  dayLabel: { flex: 1, textAlign: "center", fontSize: 11, fontWeight: "600" },
  weekRow: { flexDirection: "row", marginBottom: 4 },
  dayCell: { flex: 1, height: 36, alignItems: "center", justifyContent: "center" },
  dayNum: { fontSize: 14, fontWeight: "500" },
  section: { marginBottom: Spacing.md },
  noteInput: { minHeight: 80, borderWidth: 1, borderRadius: Spacing.radius.md, padding: Spacing.md, textAlignVertical: "top", fontSize: 15, lineHeight: 22 },
  noteActions: { flexDirection: "row", justifyContent: "flex-end", gap: Spacing.sm, marginTop: Spacing.md },
  smallBtn: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: Spacing.radius.round, minWidth: 64, alignItems: "center" },
  friendRow: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.md },
  avatar: { width: Spacing.avatar.md, height: Spacing.avatar.md, borderRadius: Spacing.avatar.md / 2, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  friendMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  bubble: { flexDirection: "row", alignItems: "flex-end", marginBottom: Spacing.md },
  bubbleLeft: { justifyContent: "flex-start" },
  bubbleRight: { justifyContent: "flex-end" },
  bubbleBody: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: Spacing.radius.lg, borderWidth: 1 },
  msgRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, padding: Spacing.sm },
  msgInput: { flex: 1, fontSize: 15, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.sm },
  sendBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", flexShrink: 0 },
});
