import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  CheckCircle2,
  Flame,
  Activity,
  Award,
  Users
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import API from '../services/api';
import { useTheme } from '../components/ThemeContext';

export default function Statistics({ user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  useEffect(() => {
    if (user && user.user_id) {
      fetchAdvancedStats();
    }
  }, [user]);

  const fetchAdvancedStats = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/stats/advanced/${user.user_id}`);
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error("Failed to fetch advanced stats", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-slate-400 animate-pulse text-sm font-semibold">Loading your metrics...</p>
      </div>
    );
  }

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200 } }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">Productivity Insights</h1>
        <p className="text-sm text-slate-400">Analyze your performance, track trends, and compare with friends.</p>
      </div>

      {/* KPI Summary Cards */}
      <motion.div 
        variants={containerVariants} 
        initial="hidden" 
        animate="show" 
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        <motion.div variants={itemVariants} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Task Completion</p>
            <div className="flex items-baseline gap-2 mt-1">
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">{stats.taskStats.completed}</h3>
              <span className="text-xs font-semibold text-slate-400">/ {stats.taskStats.total}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100/50">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Current Habit Streak</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.habitStreaks.current} <span className="text-sm text-slate-400">days</span></h3>
          </div>
          <div className="p-3 rounded-xl bg-orange-50 text-orange-500 border border-orange-100/50">
            <Flame className="h-5 w-5" />
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Longest Streak</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.habitStreaks.longest} <span className="text-sm text-slate-400">days</span></h3>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100/50">
            <Award className="h-5 w-5" />
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Friend Rank (Est.)</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              Top {stats.friendComparison && stats.friendComparison.length > 0 ? 'Tier' : '100%'}
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-purple-50 text-purple-600 border border-purple-100/50">
            <Users className="h-5 w-5" />
          </div>
        </motion.div>
      </motion.div>

      {/* Charts Section 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Productivity Trends (Last 7 Days) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-600" />
              Weekly Productivity Trends
            </h3>
          </div>
          <div className="h-72 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorHabits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#334155' : '#f1f5f9'} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: isDark ? '#64748b' : '#94a3b8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: isDark ? '#64748b' : '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', backgroundColor: isDark ? '#1e293b' : '#fff', color: isDark ? '#f8fafc' : '#000' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="tasks" name="Tasks Completed" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorTasks)" />
                <Area type="monotone" dataKey="habits" name="Habits Completed" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorHabits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Priority Distribution */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6 flex flex-col">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-emerald-600" />
              Task Priority
            </h3>
          </div>
          <div className="flex-1 min-h-[250px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.categoryDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {stats.categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', fontSize: '12px', backgroundColor: isDark ? '#1e293b' : '#fff', color: isDark ? '#f8fafc' : '#000' }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Custom Legend */}
            <div className="absolute bottom-0 left-0 w-full flex justify-center gap-4 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
              {stats.categoryDistribution.map(entry => (
                <div key={entry.name} className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                  {entry.name} ({entry.value})
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Charts Section 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Friend Comparison */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Users className="h-4 w-4 text-purple-600" />
              Friends Comparison (Tasks Completed)
            </h3>
          </div>
          
          {stats.friendComparison.length <= 1 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center text-slate-400">
              <Users className="h-10 w-10 text-slate-200 mb-2" />
              <p className="text-sm font-semibold">No friends added yet</p>
              <p className="text-xs mt-1">Add friends to see how you stack up!</p>
            </div>
          ) : (
            <div className="h-64 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.friendComparison} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={isDark ? '#334155' : '#f1f5f9'} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: isDark ? '#64748b' : '#94a3b8'}} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: isDark ? '#94a3b8' : '#64748b', fontWeight: 'bold'}} />
                  <Tooltip 
                    cursor={{fill: isDark ? '#1e293b' : '#f8fafc'}}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', backgroundColor: isDark ? '#1e293b' : '#fff', color: isDark ? '#f8fafc' : '#000' }}
                  />
                  <Bar dataKey="tasks" name="Completed Tasks" radius={[0, 4, 4, 0]} barSize={20}>
                    {
                      stats.friendComparison.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.name === 'You' ? '#4f46e5' : (isDark ? '#475569' : '#cbd5e1')} />
                      ))
                    }
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
