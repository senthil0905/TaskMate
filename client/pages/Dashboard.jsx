import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import API from "../services/api";
import MutualCalendar from '../components/MutualCalendar';
import Tasks from './Tasks';
import Habits from './Habits';
import Friends from './Friends';
import Statistics from './Statistics';
import Profile from './Profile';
import Settings from './Settings';
import NotificationDropdown from '../components/NotificationDropdown';

import {
  LayoutDashboard,
  CheckSquare,
  Flame,
  Users,
  User as UserIcon,
  Settings as SettingsIcon,
  LogOut,
  Plus,
  BarChart3,
  Calendar as CalendarIcon,
  Quote,
  Menu,
  X,
  TrendingUp,
  Bell,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';


// Habit progress colors by index (cycles for any number of habits)
const HABIT_COLORS = [
  'bg-indigo-500', 'bg-emerald-500', 'bg-orange-500',
  'bg-purple-500', 'bg-blue-500', 'bg-pink-500'
];

const quotes = [
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "Your mind is for having ideas, not holding them.", author: "David Allen" },
  { text: "Productivity is being able to do things that you were never able to do before.", author: "Franz Kafka" }
  , { text: "Make it as it was brick for brick", author: "Bruce Wane" }
];

export default function Dashboard({
  user = { name: 'Senthil' },
  setUser,
  onLogout
}) {
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);

  // Re-fetch both tasks and habits whenever Dashboard tab is active
  useEffect(() => {
    if (activeTab === 'Dashboard') {
      fetchDashboardTasks();
      fetchDashboardHabits();
    }
  }, [activeTab]);

  const fetchDashboardTasks = async () => {
    try {
      const response = await API.get("/tasks/dashboard");
      if (response.data.success) {
        setTasks(response.data.tasks);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard tasks:", error);
    }
  };

  const fetchDashboardHabits = async () => {
    try {
      const cachedUser = localStorage.getItem("user");
      const loggedInUser = cachedUser ? JSON.parse(cachedUser) : null;
      const userId = loggedInUser?.user_id;
      if (!userId) return;
      const response = await API.get(`/habits/${userId}`);
      if (response.data.success) {
        // Map backend habit shape to what the dashboard progress card expects
        const mapped = response.data.habits.map((h, i) => ({
          id: h.habit_id,
          name: h.habit_name,
          progress: 0, // progress shown as 0 until check-ins are calculated
          color: HABIT_COLORS[i % HABIT_COLORS.length]
        }));
        setHabits(mapped);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard habits:", error);
    }
  };

  // Statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const activeHabitsCount = habits.length;
  const totalFriends = 12; // Dummy static value

  const sidebarItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Tasks', icon: CheckSquare },
    { name: 'Habits', icon: Flame },
    { name: 'Friends', icon: Users },
    { name: 'Statistics', icon: BarChart3 },
    { name: 'Profile', icon: UserIcon },
    { name: 'Settings', icon: SettingsIcon },
  ];

  const handleQuickAction = (action) => {
    switch (action) {
      case 'Add Task':
      case 'view-all-tasks':
        setActiveTab('Tasks');
        break;
      case 'Add Habit':
        setActiveTab('Habits');
        break;
      case 'Add Friend':
        setActiveTab('Friends');
        break;
      case 'View Stats':
        setActiveTab('Statistics');
        break;
      default:
        console.warn(`Unknown quick action: ${action}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex font-sans text-slate-800 dark:text-slate-100">

      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-6 shrink-0 justify-between">
        <div className="space-y-8">
          {/* Logo */}
          <div className="flex items-center gap-3 px-2">
            <div className="h-9 w-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md shadow-indigo-100">
              TM
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">TaskMate</span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => setActiveTab(item.name)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800/50 hover:text-slate-900 dark:text-white'
                    }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout at bottom */}
        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all duration-200 w-full"
        >
          <LogOut className="h-5 w-5 text-red-500" />
          Logout
        </button>
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 left-0 w-64 bg-white dark:bg-slate-900 z-50 p-6 flex flex-col justify-between shadow-2xl lg:hidden"
            >
              <div className="space-y-8">
                {/* Mobile Sidebar Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md shadow-indigo-100">
                      TM
                    </div>
                    <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">TaskMate</span>
                  </div>
                  <button
                    onClick={() => setIsSidebarOpen(false)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 dark:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Mobile Navigation Links */}
                <nav className="space-y-1">
                  {sidebarItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.name;
                    return (
                      <button
                        key={item.name}
                        onClick={() => {
                          setActiveTab(item.name);
                          setIsSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                          ? 'bg-indigo-50 text-indigo-600'
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800/50 hover:text-slate-900 dark:text-white'
                          }`}
                      >
                        <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                        {item.name}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Logout button at bottom */}
              <button
                onClick={onLogout}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all duration-200 w-full"
              >
                <LogOut className="h-5 w-5 text-red-500" />
                Logout
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top Navbar */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0">
          <div className="flex items-center gap-4">
            {/* Hamburger for mobile */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800/50 rounded-xl"
            >
              <Menu className="h-6 w-6" />
            </button>

            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 hidden sm:block">
              {activeTab}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Search Bar Placeholder */}
            <div className="relative hidden md:block w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search everything..."
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all duration-200"
              />
            </div>

            {/* Notification Dropdown */}
            <NotificationDropdown />

            {/* Divider */}
            <div className="h-6 w-px bg-slate-200" />

            {/* User Profile */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Welcome back, {user?.name || 'User'}</p>
                <p className="text-xs text-slate-400">Pro Account</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold shadow-md shadow-indigo-100">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Scrollable Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-8">
          {activeTab === 'Dashboard' && (
            <>

              {/* Stat Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { title: 'Total Tasks', value: totalTasks, desc: 'Created tasks in workspaces', icon: CheckSquare, color: 'text-indigo-600 bg-indigo-50 border-indigo-100/50' },
                  { title: 'Completed Tasks', value: completedTasks, desc: 'Tasks finished successfully', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 border-emerald-100/50' },
                  { title: 'Active Habits', value: activeHabitsCount, desc: 'Daily challenges in progress', icon: Flame, color: 'text-orange-600 bg-orange-50 border-orange-100/50' },
                  { title: 'Friends', value: totalFriends, desc: 'Connected team members', icon: Users, color: 'text-purple-600 bg-purple-50 border-purple-100/50' },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <motion.div
                      key={stat.title}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.05 }}
                      whileHover={{ y: -4, scale: 1.01 }}
                      className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.04)] transition-all duration-300 flex items-start justify-between"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-slate-400">{stat.title}</p>
                        <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{stat.value}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-normal pt-1">{stat.desc}</p>
                      </div>
                      <div className={`p-3 rounded-xl border ${stat.color}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Quick Actions & Quote Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Quick Actions Card */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] lg:col-span-2 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Quick Actions</h3>
                    <p className="text-sm text-slate-400 mb-6">Create new tasks, manage habits, or connect with colleagues instantly.</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { name: 'Add Task', icon: Plus, action: 'add-task' },
                      { name: 'Add Habit', icon: Flame, action: 'add-habit' },
                      { name: 'Add Friend', icon: Users, action: 'add-friend' },
                      { name: 'View Stats', icon: BarChart3, action: 'view-stats' },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <motion.button
                          key={item.name}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleQuickAction(item.name)}
                          className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-indigo-50 border border-slate-100 dark:border-slate-800 hover:border-indigo-100 rounded-2xl transition-all duration-200 cursor-pointer group"
                        >
                          <div className="p-3 bg-white dark:bg-slate-900 group-hover:bg-indigo-600 rounded-xl shadow-sm group-hover:text-white transition-colors duration-200 mb-3">
                            <Icon className="h-5 w-5 text-indigo-600 group-hover:text-white" />
                          </div>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-indigo-600 transition-colors duration-200">{item.name}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Productivity Quote Card */}
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  onClick={() => setCurrentQuoteIndex((prev) => (prev + 1) % quotes.length)}
                  className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-6 rounded-2xl text-white shadow-xl shadow-indigo-100 flex flex-col justify-between cursor-pointer relative overflow-hidden group min-h-[200px]"
                >
                  <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 opacity-10">
                    <Quote className="w-40 h-40" />
                  </div>
                  <div className="z-10">
                    <Quote className="h-8 w-8 text-indigo-200/80 mb-4" />
                    <p className="text-base font-medium leading-relaxed italic text-indigo-50">
                      "{quotes[currentQuoteIndex].text}"
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-indigo-500/30 pt-4 z-10">
                    <span className="text-xs font-semibold tracking-wider text-indigo-200">— {quotes[currentQuoteIndex].author}</span>
                    <span className="text-[10px] bg-white dark:bg-slate-900/10 px-2 py-1 rounded-full text-indigo-100 group-hover:bg-white dark:bg-slate-900/20 transition-colors">Tap for next</span>
                  </div>
                </motion.div>
              </div>

              {/* Core Dashboard Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Recent Tasks Card */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] lg:col-span-2">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent Tasks</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Summary of pending and in-progress tasks</p>
                    </div>
                    <button
                      onClick={() => handleQuickAction('view-all-tasks')}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                    >
                      View all
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                          <th className="pb-3 pl-1">Task Name</th>
                          <th className="pb-3">Priority</th>
                          <th className="pb-3">Due Date</th>
                          <th className="pb-3 text-center">Owner</th>
                          <th className="pb-3 pr-1 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-sm">
                        {tasks.map((task) => {
                          const dateObj = new Date(task.due_date);
                          const formattedDate = isNaN(dateObj) ? '-' : dateObj.toISOString().split('T')[0];

                          return (
                            <tr key={task.task_id} className="hover:bg-slate-50/50 dark:bg-slate-950 transition-colors duration-150 group">
                              <td className="py-3.5 pl-1 font-medium text-slate-800 dark:text-slate-100">{task.title}</td>
                              <td className="py-3.5">
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-[10px] font-semibold ${task.priority === 'High'
                                  ? 'bg-red-50 text-red-600'
                                  : task.priority === 'Medium'
                                    ? 'bg-amber-50 text-amber-600'
                                    : 'bg-blue-50 text-blue-600'
                                  }`}>
                                  {task.priority}
                                </span>
                              </td>
                              <td className="py-3.5 text-slate-500 dark:text-slate-400">{formattedDate}</td>
                              <td className="py-3.5 text-center text-slate-500 dark:text-slate-400">
                                {task.is_owner ? 'You' : task.owner_name}
                              </td>
                              <td className="py-3.5 pr-1 text-right">
                                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${task.status === 'Completed'
                                  ? 'text-emerald-600'
                                  : task.status === 'In Progress'
                                    ? 'text-indigo-600'
                                    : 'text-slate-400'
                                  }`}>
                                  {task.status === 'Completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                                  {task.status === 'In Progress' && <Clock className="h-3.5 w-3.5" />}
                                  {task.status === 'Pending' && <AlertCircle className="h-3.5 w-3.5" />}
                                  {task.status}
                                </span>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Habit Progress & Calendar Column */}
                <div className="space-y-6">

                  {/* Habit Progress Card */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Habit Progress</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Tracking daily habit completion</p>
                      </div>
                      <Flame className="h-5 w-5 text-orange-500" />
                    </div>

                    <div className="space-y-5">
                      {habits.map((habit) => (
                        <div key={habit.id} className="space-y-2">
                          <div className="flex justify-between text-sm font-semibold">
                            <span className="text-slate-700 dark:text-slate-200">{habit.name}</span>
                            <span className="text-slate-500 dark:text-slate-400">{habit.progress}%</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${habit.progress}%` }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                              className={`h-full rounded-full ${habit.color}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mutual Calendar Widget */}
                  <MutualCalendar />

                </div>

              </div>
            </>
          )}
          {activeTab === 'Tasks' && (
            <Tasks />
          )}
          {activeTab === 'Habits' && (
            <Habits />
          )}
          {activeTab === 'Friends' && <Friends />}
          {activeTab === 'Statistics' && <Statistics user={user} />}
          {activeTab === 'Profile' && <Profile user={user} setUser={setUser} />}
          {activeTab === 'Settings' && <Settings />}
          {activeTab !== 'Dashboard' && activeTab !== 'Tasks' && activeTab !== 'Habits' && activeTab !== 'Friends' && activeTab !== 'Statistics' && activeTab !== 'Profile' && activeTab !== 'Settings' && (
            <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] text-center text-slate-400">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-1">{activeTab} Page</h3>
              <p className="text-xs">Under construction. API routing is fully scaffolded and ready.</p>
            </div>
          )}
        </main>
      </div>

    </div>
  );
}
