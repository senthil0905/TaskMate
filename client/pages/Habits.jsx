import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flame, 
  Plus, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  Edit3, 
  Trash2, 
  X, 
  Award, 
  Calendar as CalendarIcon, 
  ArrowUpDown, 
  TrendingUp, 
  Check, 
  Sparkles,
  Tag
} from 'lucide-react';
import API from '../services/api';

export default function Habits() {
  const [habits, setHabits] = useState([]);
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('streak'); // 'streak', 'name', 'target'

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formTargetDays, setFormTargetDays] = useState(7);
  const [formCategory, setFormCategory] = useState('Health');

  // Extract User ID from Local Storage
  const cachedUser = localStorage.getItem("user");
  const loggedInUser = cachedUser ? JSON.parse(cachedUser) : null;
  const userId = loggedInUser?.user_id;

  // Fetch all habits and logs history
  const fetchData = async () => {
    if (!userId) return;
    try {
      const habitsRes = await API.get(`/habits/${userId}`);
      const historyRes = await API.get(`/habits/history/${userId}`);
      
      if (habitsRes.data && habitsRes.data.habits) {
        setHabits(habitsRes.data.habits);
      }
      if (historyRes.data && historyRes.data.history) {
        setHistory(historyRes.data.history);
      }
    } catch (err) {
      console.error("Failed to fetch habits", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Sync Form State
  useEffect(() => {
    if (editingHabit) {
      setFormName(editingHabit.habit_name);
      
      // Parse description and category if JSON, otherwise standard description
      try {
        const parsed = JSON.parse(editingHabit.description);
        setFormDescription(parsed.description || '');
        setFormCategory(parsed.category || 'Health');
      } catch (e) {
        setFormDescription(editingHabit.description || '');
        setFormCategory('Health');
      }
      setFormTargetDays(editingHabit.target_days_per_week || 7);
    } else {
      setFormName('');
      setFormDescription('');
      setFormTargetDays(7);
      setFormCategory('Health');
    }
  }, [editingHabit]);

  // CRUD Actions
  const handleCreateHabit = async (habitPayload) => {
    try {
      await API.post('/habits', {
        user_id: userId,
        habit_name: habitPayload.name,
        description: JSON.stringify({
          description: habitPayload.description,
          category: habitPayload.category
        }),
        target_days_per_week: habitPayload.targetDays
      });
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Failed to create habit");
    }
  };

  const handleUpdateHabit = async (id, habitPayload) => {
    try {
      await API.put(`/habits/${id}`, {
        habit_name: habitPayload.name,
        description: JSON.stringify({
          description: habitPayload.description,
          category: habitPayload.category
        }),
        target_days_per_week: habitPayload.targetDays
      });
      setEditingHabit(null);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Failed to update habit");
    }
  };

  const handleDeleteHabit = async (id) => {
    if (confirm("Are you sure you want to delete this habit?")) {
      try {
        await API.delete(`/habits/${id}`);
        fetchData();
      } catch (err) {
        console.error(err);
        alert("Failed to delete habit");
      }
    }
  };

  const handleToggleCheck = async (habitId) => {
    try {
      await API.post(`/habits/${habitId}/check`, {
        user_id: userId,
        notes: "Completed today"
      });
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Failed to check habit");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: formName,
      description: formDescription,
      category: formCategory,
      targetDays: parseInt(formTargetDays)
    };

    if (editingHabit) {
      handleUpdateHabit(editingHabit.habit_id, payload);
    } else {
      handleCreateHabit(payload);
    }
  };

  // Helper function to format dates to local YYYY-MM-DD
  const getTodayDateString = () => {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    const localDate = new Date(d.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().split('T')[0];
  };

  const getYesterdayDateString = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const offset = d.getTimezoneOffset();
    const localDate = new Date(d.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().split('T')[0];
  };

  // Helper calculations for streaks & status
  const calculateHabitMetrics = (habit) => {
    const todayStr = getTodayDateString();
    const yesterdayStr = getYesterdayDateString();

    // Filter logs for this specific habit name
    const logs = history.filter(h => h.habit_name === habit.habit_name && h.completed);

    const logDatesSet = new Set(logs.map(log => {
      // Split T if ISO timestamp
      return log.log_date ? log.log_date.split('T')[0] : '';
    }));

    const completedToday = logDatesSet.has(todayStr);
    const completedYesterday = logDatesSet.has(yesterdayStr);

    // Calculate Streak
    let currentStreak = 0;
    let checkDate = new Date();

    // If not completed today, check starting from yesterday
    if (!completedToday && !completedYesterday) {
      currentStreak = 0;
    } else {
      if (!completedToday) {
        checkDate.setDate(checkDate.getDate() - 1);
      }
      
      while (true) {
        const offset = checkDate.getTimezoneOffset();
        const checkStr = new Date(checkDate.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
        
        if (logDatesSet.has(checkStr)) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }

    // Longest Streak calculation
    let longestStreak = 0;
    let tempStreak = 0;
    const sortedDates = Array.from(logDatesSet).sort((a, b) => b.localeCompare(a)); // Newest first

    if (sortedDates.length > 0) {
      let prevDate = new Date(sortedDates[0]);
      tempStreak = 1;
      longestStreak = 1;

      for (let i = 1; i < sortedDates.length; i++) {
        const currDate = new Date(sortedDates[i]);
        const diffTime = Math.abs(prevDate - currDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          tempStreak++;
        } else {
          if (tempStreak > longestStreak) {
            longestStreak = tempStreak;
          }
          tempStreak = 1;
        }
        prevDate = currDate;
      }
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
      }
    }

    // Completion Rate (Logs completed / total habits target days * past weeks or simply calculated target completion vs actual)
    const targetDays = habit.target_days_per_week || 7;
    const completionPercentage = Math.min(100, Math.round((logs.length / (targetDays * 4)) * 100)) || 0; // rate based on last 4 weeks

    // Parse Description & Category
    let cleanDesc = habit.description || '';
    let category = 'Health';
    try {
      const parsed = JSON.parse(habit.description);
      cleanDesc = parsed.description || '';
      category = parsed.category || 'Health';
    } catch (e) {}

    return {
      completedToday,
      currentStreak,
      longestStreak,
      completionPercentage,
      description: cleanDesc,
      category
    };
  };

  // Filter & Sort Habits
  const processedHabits = habits.map(h => ({
    ...h,
    metrics: calculateHabitMetrics(h)
  }));

  const filteredHabits = processedHabits
    .filter(habit => {
      const matchesSearch = habit.habit_name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || habit.metrics.category === categoryFilter;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'streak') {
        return b.metrics.currentStreak - a.metrics.currentStreak;
      } else if (sortBy === 'name') {
        return a.habit_name.localeCompare(b.habit_name);
      } else if (sortBy === 'target') {
        return b.target_days_per_week - a.target_days_per_week;
      }
      return 0;
    });

  // Global Statistics
  const totalHabits = processedHabits.length;
  const completedTodayCount = processedHabits.filter(h => h.metrics.completedToday).length;
  const bestStreak = processedHabits.length ? Math.max(...processedHabits.map(h => h.metrics.longestStreak)) : 0;
  const avgCompletionRate = processedHabits.length ? Math.round(processedHabits.reduce((acc, h) => acc + h.metrics.completionPercentage, 0) / totalHabits) : 0;

  return (
    <div className="space-y-6">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">Habit Tracker</h1>
          <p className="text-sm text-slate-400">Establish streaks, log completions, and improve daily discipline.</p>
        </div>
        <button
          onClick={() => {
            setEditingHabit(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm self-start sm:self-center cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create Habit
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { title: 'Active Habits', value: totalHabits, color: 'text-indigo-600 bg-indigo-50 border-indigo-100/50', icon: Flame },
          { title: 'Completed Today', value: completedTodayCount, color: 'text-emerald-600 bg-emerald-50 border-emerald-100/50', icon: CheckCircle2 },
          { title: 'Best Streak', value: `${bestStreak} days`, color: 'text-orange-600 bg-orange-50 border-orange-100/50', icon: Award },
          { title: 'Avg Completion Rate', value: `${avgCompletionRate}%`, color: 'text-purple-600 bg-purple-50 border-purple-100/50', icon: TrendingUp },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-400">{stat.title}</p>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-xl border ${stat.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter and Search Panel */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search habits..."
            className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-3 py-1.5 rounded-xl">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-transparent outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              <option value="Health">Health</option>
              <option value="Fitness">Fitness</option>
              <option value="Work">Work</option>
              <option value="Mind">Mind</option>
              <option value="Social">Social</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-3 py-1.5 rounded-xl">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-transparent outline-none cursor-pointer"
            >
              <option value="streak">Sort by Streak</option>
              <option value="name">Sort by Name</option>
              <option value="target">Sort by Target Days</option>
            </select>
          </div>

        </div>
      </div>

      {/* Habit Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredHabits.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] text-center text-slate-400 col-span-2">
            <Flame className="h-10 w-10 mx-auto mb-3 text-slate-300" />
            <p className="text-sm font-semibold">No habits found. Create one above!</p>
          </div>
        ) : (
          filteredHabits.map((habit) => (
            <motion.div
              layout
              key={habit.habit_id}
              className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-4 hover:shadow-[0_8px_20px_rgba(0,0,0,0.03)] transition-all duration-300 relative overflow-hidden"
            >
              {/* Card top details */}
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 flex items-center gap-1 w-max">
                      <Tag className="h-2.5 w-2.5" />
                      {habit.metrics.category}
                    </span>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 tracking-tight">{habit.habit_name}</h3>
                  </div>

                  {/* Completion Toggle */}
                  <button
                    onClick={() => handleToggleCheck(habit.habit_id)}
                    className={`h-9 w-9 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                      habit.metrics.completedToday 
                        ? 'bg-emerald-500 border-emerald-500 text-white' 
                        : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:border-emerald-500 hover:text-emerald-500'
                    }`}
                  >
                    <Check className="h-5 w-5" />
                  </button>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{habit.metrics.description || "No description provided."}</p>
              </div>

              {/* Streaks & Performance info */}
              <div className="grid grid-cols-3 gap-2 border-y border-slate-50 py-3.5 text-center">
                <div>
                  <p className="text-[10px] font-medium text-slate-400">Current Streak</p>
                  <p className="text-sm font-extrabold text-slate-700 dark:text-slate-200 mt-1 flex items-center justify-center gap-0.5">
                    <Flame className="h-4 w-4 text-orange-500 fill-orange-500" />
                    {habit.metrics.currentStreak} days
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-slate-400">Longest Streak</p>
                  <p className="text-sm font-extrabold text-slate-700 dark:text-slate-200 mt-1 flex items-center justify-center gap-0.5">
                    <Award className="h-4 w-4 text-amber-500" />
                    {habit.metrics.longestStreak} days
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-slate-400">Target frequency</p>
                  <p className="text-sm font-extrabold text-slate-700 dark:text-slate-200 mt-1">
                    {habit.target_days_per_week} days/wk
                  </p>
                </div>
              </div>

              {/* Progress & Bottom Actions */}
              <div className="flex items-center justify-between pt-2">
                <div className="w-1/2 space-y-1">
                  <div className="flex justify-between text-[10px] font-semibold text-slate-400">
                    <span>Performance</span>
                    <span>{habit.metrics.completionPercentage}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-full rounded-full" 
                      style={{ width: `${habit.metrics.completionPercentage}%` }} 
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingHabit(habit);
                      setIsModalOpen(true);
                    }}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800/50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteHabit(habit.habit_id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800/50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

            </motion.div>
          ))
        )}
      </div>

      {/* CREATE & EDIT HABIT MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden z-10 flex flex-col"
            >
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {editingHabit ? 'Edit Habit' : 'Create Habit'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 dark:bg-slate-800 rounded-lg text-slate-400">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs sm:text-sm">
                <div className="space-y-1.5">
                  <label className="block font-medium text-slate-700 dark:text-slate-200">Habit Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                    placeholder="e.g. Morning Jog"
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-medium text-slate-700 dark:text-slate-200">Description</label>
                  <textarea
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Brief description of the habit..."
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all text-xs resize-none min-h-[60px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block font-medium text-slate-700 dark:text-slate-200">Category</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all text-xs cursor-pointer"
                    >
                      <option value="Health">Health</option>
                      <option value="Fitness">Fitness</option>
                      <option value="Work">Work</option>
                      <option value="Mind">Mind</option>
                      <option value="Social">Social</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-medium text-slate-700 dark:text-slate-200">Target Days/Wk</label>
                    <select
                      value={formTargetDays}
                      onChange={(e) => setFormTargetDays(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all text-xs cursor-pointer"
                    >
                      {[1, 2, 3, 4, 5, 6, 7].map(num => (
                        <option key={num} value={num}>{num} {num === 1 ? 'day' : 'days'}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 font-semibold px-4 py-2 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-sm transition-colors cursor-pointer"
                  >
                    {editingHabit ? 'Save Changes' : 'Create Habit'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
