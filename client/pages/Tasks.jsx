import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckSquare, 
  Plus, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Edit3, 
  Trash2, 
  X, 
  Calendar as CalendarIcon, 
  ArrowUpDown, 
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import API from '../services/api';

export default function Tasks({ openCreateModalOnLoad, setOpenCreateModalOnLoad }) {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('dueDate'); // 'dueDate', 'priority', 'name'
  
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    if (openCreateModalOnLoad) {
      setEditingTask(null);
      setIsModalOpen(true);
      if (setOpenCreateModalOnLoad) setOpenCreateModalOnLoad(false);
    }
  }, [openCreateModalOnLoad, setOpenCreateModalOnLoad]);
  
  // Form State
  const [formName, setFormName] = useState('');
  const [formPriority, setFormPriority] = useState('Medium');
  const [formStatus, setFormStatus] = useState('Pending');
  const [formDueDate, setFormDueDate] = useState('');

  // Extract User ID from Local Storage
  const cachedUser = localStorage.getItem("user");
  const loggedInUser = cachedUser ? JSON.parse(cachedUser) : null;
  const userId = loggedInUser?.user_id;

  // Fetch tasks (GET)
  const fetchTasks = async () => {
    if (!userId) return;
    try {
      const res = await API.get(`/tasks/${userId}`);
      if (res.data && res.data.tasks) {
        const mapped = res.data.tasks.map(t => ({
          id: t.task_id,
          name: t.title,
          priority: t.priority,
          dueDate: t.due_date ? t.due_date.split('T')[0] : '',
          status: t.status
        }));
        setTasks(mapped);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Sync Form when Editing Task changes
  useEffect(() => {
    if (editingTask) {
      setFormName(editingTask.name);
      setFormPriority(editingTask.priority);
      setFormStatus(editingTask.status);
      setFormDueDate(editingTask.dueDate);
    } else {
      setFormName('');
      setFormPriority('Medium');
      setFormStatus('Pending');
      setFormDueDate('');
    }
  }, [editingTask]);

  // REST API Handlers
  const handleCreateTask = async (taskData) => {
    try {
      await API.post('/tasks', {
        user_id: userId,
        title: taskData.name,
        description: "",
        priority: taskData.priority,
        due_date: taskData.dueDate
      });
      setIsModalOpen(false);
      fetchTasks();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to create task");
    }
  };

  const handleUpdateTask = async (id, taskData) => {
    try {
      await API.put(`/tasks/${id}`, {
        title: taskData.name,
        description: "",
        priority: taskData.priority,
        due_date: taskData.dueDate
      });
      setEditingTask(null);
      setIsModalOpen(false);
      fetchTasks();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to update task");
    }
  };

  const handleDeleteTask = async (id) => {
    if (confirm("Are you sure you want to delete this task?")) {
      try {
        await API.delete(`/tasks/${id}`);
        fetchTasks();
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || "Failed to delete task");
      }
    }
  };

  const toggleTaskStatus = async (task) => {
    try {
      await API.patch(`/tasks/${task.id}/status`);
      fetchTasks();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to toggle task status");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: formName,
      priority: formPriority,
      status: formStatus,
      dueDate: formDueDate
    };

    if (editingTask) {
      handleUpdateTask(editingTask.id, payload);
    } else {
      handleCreateTask(payload);
    }
  };

  // Statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
  const pendingTasks = tasks.filter(t => t.status === 'Pending').length;
  const completionPercentage = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Priority ranking for sorting
  const priorityWeight = { High: 3, Medium: 2, Low: 1 };

  // Filter & Sort Logic
  const filteredTasks = tasks
    .filter(task => {
      const matchesSearch = task.name.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    })
    .sort((a, b) => {
      if (sortBy === 'dueDate') {
        return a.dueDate.localeCompare(b.dueDate);
      } else if (sortBy === 'priority') {
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      } else if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });

  return (
    <div className="space-y-6">
      
      {/* Title & Top Action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">Task Management</h1>
          <p className="text-sm text-slate-400">Organize, track, and complete your tasks efficiently.</p>
        </div>
        
        <button
          onClick={() => {
            setEditingTask(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm shadow-indigo-100 self-start sm:self-center cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create Task
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { title: 'Total Tasks', value: totalTasks, color: 'text-indigo-600 bg-indigo-50 border-indigo-100/50', icon: CheckSquare },
          { title: 'Completed Tasks', value: completedTasks, color: 'text-emerald-600 bg-emerald-50 border-emerald-100/50', icon: CheckCircle2 },
          { title: 'In Progress', value: inProgressTasks, color: 'text-blue-600 bg-blue-50 border-blue-100/50', icon: Clock },
          { title: 'Pending Tasks', value: pendingTasks, color: 'text-amber-600 bg-amber-50 border-amber-100/50', icon: AlertCircle },
        ].map((stat, i) => {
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

      {/* Global Progress Bar */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] space-y-2">
        <div className="flex justify-between text-sm font-semibold">
          <span className="text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-indigo-600" />
            Task Completion Rate
          </span>
          <span className="text-indigo-600">{completionPercentage}%</span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${completionPercentage}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full rounded-full bg-indigo-600"
          />
        </div>
      </div>

      {/* Filters, Search & Sort Panel */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all"
          />
        </div>

        {/* Filters and Sorting controls */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          
          {/* Status filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-3 py-1.5 rounded-xl">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-transparent outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Priority filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-3 py-1.5 rounded-xl">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-transparent outline-none cursor-pointer"
            >
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Sorting */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-3 py-1.5 rounded-xl">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-transparent outline-none cursor-pointer"
            >
              <option value="dueDate">Sort by Due Date</option>
              <option value="priority">Sort by Priority</option>
              <option value="name">Sort by Name</option>
            </select>
          </div>

        </div>
      </div>

      {/* Task List table/card layout */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CheckSquare className="h-10 w-10 mx-auto mb-3 text-slate-300" />
            <p className="text-sm font-semibold">No tasks found matching filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Task Name</th>
                  <th className="py-4 px-6">Priority</th>
                  <th className="py-4 px-6">Due Date</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                <AnimatePresence initial={false}>
                  {filteredTasks.map((task) => (
                    <motion.tr 
                      key={task.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="hover:bg-slate-50/30 transition-colors group"
                    >
                      <td className="py-4 px-6">
                        <button
                          onClick={() => toggleTaskStatus(task)}
                          className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all cursor-pointer ${
                            task.status === 'Completed'
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-slate-300 hover:border-indigo-500'
                          }`}
                        >
                          {task.status === 'Completed' && <CheckCircle2 className="h-4 w-4 text-white" />}
                        </button>
                      </td>
                      <td className={`py-4 px-6 font-semibold transition-all ${
                        task.status === 'Completed' ? 'text-slate-400 line-through font-normal' : 'text-slate-800 dark:text-slate-100'
                      }`}>
                        {task.name}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          task.priority === 'High' 
                            ? 'bg-red-50 text-red-600' 
                            : task.priority === 'Medium'
                              ? 'bg-amber-50 text-amber-600'
                              : 'bg-blue-50 text-blue-600'
                        }`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-500 dark:text-slate-400 text-xs">
                        <div className="flex items-center gap-1.5">
                          <CalendarIcon className="h-3.5 w-3.5 text-slate-400" />
                          {task.dueDate}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setEditingTask(task);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800/50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800/50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 2. Create/Edit Task Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden z-10 flex flex-col"
            >
              
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {editingTask ? 'Edit Task' : 'Create Task'}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 dark:bg-slate-800 rounded-lg text-slate-400 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs sm:text-sm">
                
                {/* Task Name */}
                <div className="space-y-1.5">
                  <label className="block font-medium text-slate-700 dark:text-slate-200">Task Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                    placeholder="e.g. Write documentation"
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  
                  {/* Priority */}
                  <div className="space-y-1.5">
                    <label className="block font-medium text-slate-700 dark:text-slate-200">Priority</label>
                    <select
                      value={formPriority}
                      onChange={(e) => setFormPriority(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all text-xs cursor-pointer"
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>

                  {/* Status */}
                  <div className="space-y-1.5">
                    <label className="block font-medium text-slate-700 dark:text-slate-200">Status</label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all text-xs cursor-pointer"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                </div>

                {/* Due Date */}
                <div className="space-y-1.5">
                  <label className="block font-medium text-slate-700 dark:text-slate-200">Due Date</label>
                  <input
                    type="date"
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all text-xs cursor-pointer"
                  />
                </div>

                {/* Buttons */}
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
                    {editingTask ? 'Save Changes' : 'Create Task'}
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
