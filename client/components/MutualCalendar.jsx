import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  UserPlus, 
  Clock, 
  Info, 
  X, 
  Star, 
  Users, 
  Mail, 
  Check, 
  Eye, 
  Lock, 
  EyeOff, 
  MessageSquare, 
  Send, 
  Save, 
  Trash2 
} from 'lucide-react';
import DayEvents from './DayEvents';
import FriendsSchedule from './FriendsSchedule';
import MutualFreeTime from './MutualFreeTime';
import InvitationsPanel from './InvitationsPanel';
import API from '../services/api';

// Dummy JSON Data (At least 4 friends, 15 events, 3 shared events, 2 pending invitations)
const initialEvents = [
  { id: 1, owner: "You", title: "College Lectures", date: "2026-08-06", start: "09:00", end: "12:00", visibility: "public", type: "education" },
  { id: 2, owner: "You", title: "Dentist Appointment", date: "2026-08-07", start: "14:00", end: "15:00", visibility: "private", type: "health" },
  { id: 3, owner: "You", title: "Gym Workout", date: "2026-08-06", start: "17:00", end: "18:30", visibility: "friends", type: "fitness" },
  { id: 4, owner: "You", title: "Client Sync Meeting", date: "2026-08-12", start: "10:00", end: "11:00", visibility: "public", type: "work" },
  { id: 5, owner: "You", title: "MERN Dev Coding", date: "2026-08-08", start: "13:00", end: "16:00", visibility: "private", type: "work" },
  { id: 6, owner: "Rahul", title: "Football Practice", date: "2026-08-06", start: "10:00", end: "11:30", visibility: "friends", type: "sports" },
  { id: 7, owner: "Priya", title: "Marketing Strategy Session", date: "2026-08-06", start: "09:00", end: "10:30", visibility: "public", type: "work" },
  { id: 8, owner: "Arjun", title: "Guitar Class", date: "2026-08-07", start: "16:00", end: "17:30", visibility: "friends", type: "hobby" },
  { id: 9, owner: "Sneha", title: "Design Sprint Review", date: "2026-08-06", start: "14:00", end: "15:30", visibility: "public", type: "design" },
  { id: 10, owner: "Rahul", title: "Coding Bootcamp Mentor Session", date: "2026-08-08", start: "15:00", end: "17:00", visibility: "friends", type: "education" },
  { id: 11, owner: "Priya", title: "Yoga & Mindfulness", date: "2026-08-08", start: "07:00", end: "08:30", visibility: "friends", type: "health" },
  { id: 12, owner: "Shared Event", title: "Study Session", date: "2026-08-06", start: "18:00", end: "20:00", visibility: "public", type: "education", members: ["You", "Rahul", "Priya"] },
  { id: 13, owner: "Shared Event", title: "Weekly Sync & Review", date: "2026-08-10", start: "11:00", end: "12:30", visibility: "friends", type: "work", members: ["You", "Rahul", "Priya", "Arjun", "Sneha"] },
  { id: 14, owner: "Shared Event", title: "Weekend Gaming Night", date: "2026-08-08", start: "20:00", end: "23:00", visibility: "friends", type: "social", members: ["You", "Arjun", "Rahul"] },
  { id: 15, owner: "Rahul", title: "Library Research (Conflict)", date: "2026-08-06", start: "17:30", end: "19:00", visibility: "friends", type: "education" }
];

const initialInvitations = [
  { id: 1, title: "Study Group Prep", date: "2026-08-07", time: "05:00 PM", host: "Rahul", location: "Discord", duration: "1.5 hrs" },
  { id: 2, title: "UI/UX Brainstorm", date: "2026-08-09", time: "02:00 PM", host: "Sneha", location: "Google Meet", duration: "1 hr" }
];

const initialFriends = [
  { name: "Rahul", status: "Football Practice", time: "10:00 AM", avatar: "R", color: "bg-emerald-500", email: "rahul@example.com" },
  { name: "Priya", status: "Office Meet", time: "09:00 AM", avatar: "P", color: "bg-blue-500", email: "priya@example.com" },
  { name: "Arjun", status: "Free", time: "", avatar: "A", color: "bg-slate-300", email: "arjun@example.com" },
  { name: "Sneha", status: "Design Sprint", time: "02:00 PM", avatar: "S", color: "bg-purple-500", email: "sneha@example.com" }
];

// Interactive Notes & Discussion Dummy Data
const initialPersonalNotes = {
  "2026-08-06": "Finish MERN project setup and database schema validation.",
  "2026-08-07": "Dentist visit at 2:00 PM, then study."
};

const initialFriendNotes = {
  "2026-08-06": [
    { name: "Rahul", avatar: "R", note: "Football practice at 5 PM", time: "10 mins ago" },
    { name: "Priya", avatar: "P", note: "Library until 7 PM", time: "1 hour ago" }
  ],
  "2026-08-07": [
    { name: "Arjun", avatar: "A", note: "Guitar practice session", time: "2 hours ago" }
  ]
};

const initialDiscussions = {
  "2026-08-06": [
    { sender: "Rahul", avatar: "R", message: "Can we shift the meeting to 4 PM?", time: "10:30 AM" },
    { sender: "You", avatar: "Y", message: "Sure, works for me.", time: "10:32 AM" }
  ]
};

export default function MutualCalendar() {
  const [selectedDate, setSelectedDate] = useState('2026-08-06');
  const [events, setEvents] = useState(initialEvents);
  const [invitations, setInvitations] = useState(initialInvitations);
  const [friends] = useState(initialFriends);
  
  // Modals & Panels State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Notes & Chat State
  const [personalNotes, setPersonalNotes] = useState({});
  const [friendNotes, setFriendNotes] = useState({});
  const [discussions, setDiscussions] = useState({});
  
  const [currentNoteText, setCurrentNoteText] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [isNoteSaved, setIsNoteSaved] = useState(false);

  const fetchDateData = async (dateStr) => {
    try {
      const res = await API.get(`/calendar/${dateStr}`);
      if (res.data && res.data.success) {
        setPersonalNotes(prev => ({ ...prev, [dateStr]: res.data.personalNote }));
        setFriendNotes(prev => ({ ...prev, [dateStr]: res.data.friendNotes }));
        setDiscussions(prev => ({ ...prev, [dateStr]: res.data.discussions }));
        setCurrentNoteText(res.data.personalNote);
      }
    } catch (err) {
      console.error("Failed to fetch calendar data:", err);
    }
  };

  // Sync current note text when selected date changes
  useEffect(() => {
    fetchDateData(selectedDate);
    setIsNoteSaved(false);
  }, [selectedDate]);

  // Calendar parameters for August 2026
  const daysInMonth = 31;
  const startOffset = 6; // August 1st starts on Saturday

  const handleQuickAction = (action) => {
    alert(`Quick Action: "${action}" triggered. (Ready for backend API Integration)`);
  };

  const handleAcceptInvite = (id) => {
    const invite = invitations.find(inv => inv.id === id);
    if (invite) {
      const newEvent = {
        id: events.length + 1,
        owner: "You",
        title: invite.title,
        date: invite.date,
        start: invite.time.includes("PM") ? `${parseInt(invite.time.split(":")[0]) + 12}:00` : `${invite.time.split(":")[0]}:00`,
        end: invite.time.includes("PM") ? `${parseInt(invite.time.split(":")[0]) + 13}:30` : `${parseInt(invite.time.split(":")[0]) + 1}:30`,
        visibility: "friends",
        type: "social"
      };
      setEvents([...events, newEvent]);
      setInvitations(invitations.filter(inv => inv.id !== id));
      alert(`Accepted invitation to "${invite.title}"`);
    }
  };

  const handleDeclineInvite = (id) => {
    setInvitations(invitations.filter(inv => inv.id !== id));
  };

  const handleSaveNote = async () => {
    try {
      await API.post('/calendar/notes', { date: selectedDate, note: currentNoteText });
      setPersonalNotes(prev => ({
        ...prev,
        [selectedDate]: currentNoteText
      }));
      setIsNoteSaved(true);
      setTimeout(() => setIsNoteSaved(false), 2000);
    } catch (err) {
      console.error(err);
      alert("Failed to save note");
    }
  };

  const handleDeleteNote = async () => {
    try {
      await API.delete(`/calendar/notes/${selectedDate}`);
      const updated = { ...personalNotes };
      delete updated[selectedDate];
      setPersonalNotes(updated);
      setCurrentNoteText('');
    } catch (err) {
      console.error(err);
      alert("Failed to delete note");
    }
  };

  const handleSendChatMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    try {
      await API.post('/calendar/discussions', { date: selectedDate, message: chatInput.trim() });
      setChatInput('');
      fetchDateData(selectedDate);
    } catch (err) {
      console.error(err);
      alert("Failed to send message");
    }
  };

  const getDotsForDate = (dateStr) => {
    const dayEvents = events.filter(e => e.date === dateStr);
    const dayInvites = invitations.filter(i => i.date === dateStr);

    const dots = [];
    let hasConflict = false;

    const times = dayEvents.map(e => ({ start: e.start, end: e.end }));
    for (let i = 0; i < times.length; i++) {
      for (let j = i + 1; j < times.length; j++) {
        if (times[i].start < times[j].end && times[j].start < times[i].end) {
          hasConflict = true;
          break;
        }
      }
    }

    if (hasConflict) dots.push('bg-red-500');
    dayEvents.forEach(e => {
      if (e.owner === "You") {
        if (!dots.includes('bg-blue-500')) dots.push('bg-blue-500');
      } else if (e.owner === "Shared Event") {
        if (!dots.includes('bg-purple-500')) dots.push('bg-purple-500');
      } else {
        if (!dots.includes('bg-emerald-500')) dots.push('bg-emerald-500');
      }
    });

    if (dayInvites.length > 0 && !dots.includes('bg-yellow-500')) {
      dots.push('bg-yellow-500');
    }

    return dots.slice(0, 4);
  };

  const renderCalendarGrid = (isInModal = false) => {
    return (
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {/* Offset days */}
        {Array.from({ length: startOffset }).map((_, i) => (
          <span key={`offset-${i}`} className="py-2 text-slate-200">
            {26 + i}
          </span>
        ))}

        {/* Active Month Days */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const dayNum = i + 1;
          const formattedDayNum = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;
          const dateStr = `2026-08-${formattedDayNum}`;
          const isSelected = selectedDate === dateStr;
          const isToday = dayNum === 6;
          const dots = getDotsForDate(dateStr);

          return (
            <button
              key={dateStr}
              onClick={() => {
                setSelectedDate(dateStr);
                setIsDetailOpen(true);
              }}
              className={`py-2 rounded-xl relative flex flex-col items-center justify-center transition-all ${
                isSelected 
                  ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-100' 
                  : isToday 
                    ? 'border border-indigo-600/30 font-semibold text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800/50' 
                    : 'text-slate-800 dark:text-slate-100 hover:bg-indigo-50 font-medium'
              }`}
            >
              <span>{dayNum}</span>
              <div className="flex gap-0.5 mt-0.5 justify-center absolute bottom-1">
                {dots.map((dotClass, idx) => (
                  <span key={idx} className={`h-1 w-1 rounded-full ${isSelected ? 'bg-white dark:bg-slate-900' : dotClass}`} />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  // Date Formatting for Detail Header
  const getFormattedDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  };

  const currentFriendNotes = friendNotes[selectedDate] || [];
  const currentDiscussions = discussions[selectedDate] || [];

  return (
    <>
      {/* 1. Inline Dashboard Widget view */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">August 2026</h3>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded-md transition-colors"
          >
            Mutual View
          </button>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400 mb-2">
          <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
        </div>

        {/* Grid */}
        {renderCalendarGrid(false)}

        {/* Short legend */}
        <div className="mt-4 pt-3 border-t border-slate-50 flex flex-wrap gap-2 text-[9px] font-semibold text-slate-400 justify-center">
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-blue-500" />Mine</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Friends</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-purple-500" />Shared</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-red-500" />Conflict</span>
        </div>
      </div>

      {/* 2. Collaborative Mutual Calendar Modal (Scheduler view) */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 md:p-10">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-md"
            />

            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="bg-slate-50/95 w-full max-w-6xl rounded-3xl shadow-2xl border border-white/60 overflow-hidden z-10 flex flex-col max-h-[90vh] relative"
            >
              <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                    <CalendarIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">TaskMate Collaborative Scheduler</h3>
                    <p className="text-xs text-slate-400">Coordinating schedules and overlapping free time</p>
                  </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 dark:bg-slate-800 rounded-lg text-slate-400">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                  <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Active Date: <span className="text-indigo-600 font-bold">{selectedDate}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleQuickAction("Create Event")} className="flex items-center gap-1.5 bg-indigo-600 text-white font-semibold text-xs px-3 py-2 rounded-xl transition-all shadow-sm">
                      <Plus className="h-3.5 w-3.5" /> Create Event
                    </button>
                    <button onClick={() => handleQuickAction("Invite Friends")} className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs px-3 py-2 rounded-xl transition-all">
                      <UserPlus className="h-3.5 w-3.5" /> Invite Friends
                    </button>
                    <button onClick={() => handleQuickAction("Find Mutual Time")} className="flex items-center gap-1.5 bg-indigo-50 text-indigo-600 font-semibold text-xs px-3 py-2 rounded-xl transition-all">
                      <Clock className="h-3.5 w-3.5" /> Find Mutual Time
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-100 font-sans">August 2026</span>
                        <span className="text-[10px] text-slate-400 font-semibold">Calendar</span>
                      </div>
                      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400 mb-2">
                        <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
                      </div>
                      {renderCalendarGrid(true)}
                    </div>
                    <MutualFreeTime selectedDate={selectedDate} events={events} friends={friends} />
                  </div>
                  <div className="md:col-span-1">
                    <DayEvents selectedDate={selectedDate} events={events} />
                  </div>
                  <div className="space-y-6">
                    <FriendsSchedule selectedDate={selectedDate} events={events} friends={friends} />
                    <InvitationsPanel invitations={invitations} onAccept={handleAcceptInvite} onDecline={handleDeclineInvite} />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. New Date Detail Modal (Popup for My Note, Friend Notes, & Discussions) */}
      <AnimatePresence>
        {isDetailOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDetailOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-md"
            />

            {/* Responsive container: centered card on desktop, bottom-sheet style behavior on mobile */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 50 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="bg-white dark:bg-slate-900/95 w-full max-w-xl rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden z-10 flex flex-col max-h-[85vh] md:max-h-[90vh]"
            >
              
              {/* Header */}
              <div className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 bg-purple-600 rounded-xl flex items-center justify-center text-white">
                    <CalendarIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Date Plans</h3>
                    <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">{getFormattedDate(selectedDate)}</h2>
                  </div>
                </div>
                <button 
                  onClick={() => setIsDetailOpen(false)}
                  className="p-1.5 hover:bg-slate-200 rounded-xl text-slate-400 hover:text-slate-600 dark:text-slate-300 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Section 1: My Note */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-purple-600" />
                      My Note
                    </h4>
                    {isNoteSaved && (
                      <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                        Auto-saved
                      </span>
                    )}
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 space-y-3">
                    <textarea
                      value={currentNoteText}
                      onChange={(e) => {
                        setCurrentNoteText(e.target.value);
                        // Save on keypress (Auto-save)
                        setPersonalNotes(prev => ({
                          ...prev,
                          [selectedDate]: e.target.value
                        }));
                      }}
                      placeholder="Write your plans, reminders, meetings, assignments..."
                      className="w-full bg-transparent outline-none text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 min-h-[80px] resize-none"
                    />
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700/50">
                      <button
                        onClick={handleDeleteNote}
                        disabled={!currentNoteText}
                        className="text-xs font-semibold text-red-500 hover:text-red-600 disabled:opacity-40 flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete Note
                      </button>
                      <button
                        onClick={handleSaveNote}
                        className="bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs px-3.5 py-1.5 rounded-xl shadow-sm shadow-purple-100 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Save Note
                      </button>
                    </div>
                  </div>
                </div>

                {/* Section 2: Friend Notes */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Shared Friend Notes
                  </h4>
                  {currentFriendNotes.length === 0 ? (
                    <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 text-center text-xs text-slate-400 italic">
                      No shared plans for this day.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentFriendNotes.map((friend, idx) => (
                        <div key={idx} className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="h-6 w-6 rounded-lg bg-indigo-100 text-indigo-600 font-bold text-xs flex items-center justify-center">
                                {friend.avatar}
                              </div>
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{friend.name}</span>
                            </div>
                            <span className="text-[9px] text-slate-400">{friend.time}</span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300">{friend.note}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Section 3: Discussion */}
                <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-6">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    Discussion Thread
                  </h4>
                  
                  {/* Chat Message Panel */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex flex-col gap-3 min-h-[140px] max-h-[220px] overflow-y-auto">
                    {currentDiscussions.length === 0 ? (
                      <div className="flex-1 flex items-center justify-center text-center text-xs text-slate-400 italic">
                        Start a conversation for this date.
                      </div>
                    ) : (
                      currentDiscussions.map((chat, idx) => {
                        const isMe = chat.sender === 'You';
                        return (
                          <div key={idx} className={`flex items-start gap-2.5 max-w-[85%] ${isMe ? 'self-end flex-row-reverse' : ''}`}>
                            <div className={`h-6.5 w-6.5 rounded-lg flex items-center justify-center font-bold text-xs ${
                              isMe ? 'bg-purple-100 text-purple-700' : 'bg-indigo-100 text-indigo-700'
                            }`}>
                              {chat.avatar}
                            </div>
                            <div className={`p-2.5 rounded-2xl text-xs space-y-1 ${
                              isMe ? 'bg-purple-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none'
                            }`}>
                              <div className="flex items-center gap-2 justify-between">
                                <span className={`font-bold ${isMe ? 'text-purple-100' : 'text-slate-900 dark:text-white'}`}>{chat.sender}</span>
                                <span className={`text-[8px] ${isMe ? 'text-purple-200' : 'text-slate-400'}`}>{chat.time}</span>
                              </div>
                              <p className="leading-normal">{chat.message}</p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Input form */}
                  <form onSubmit={handleSendChatMessage} className="flex gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-2.5 text-xs focus:outline-none focus:border-purple-500 transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim()}
                      className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white p-2.5 rounded-2xl transition-colors cursor-pointer"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
