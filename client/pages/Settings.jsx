import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, User, Bell, Shield, Smartphone, Key, Trash2, LogOut, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { useTheme } from '../components/ThemeContext';
import API from '../services/api';

export default function Settings({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('Account');
  const { theme, toggleTheme } = useTheme();

  const tabs = [
    { name: 'Account', icon: User },
    { name: 'Notifications', icon: Bell },
    { name: 'Appearance', icon: Sun },
    { name: 'Privacy & Security', icon: Shield },
    { name: 'Devices', icon: Smartphone },
  ];

  // =====================
  // ACCOUNT / PASSWORD
  // =====================
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordStatus, setPasswordStatus] = useState({ type: '', message: '' });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordStatus({ type: '', message: '' });
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return setPasswordStatus({ type: 'error', message: 'New passwords do not match' });
    }
    setIsUpdatingPassword(true);
    try {
      const res = await API.put('/user/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      setPasswordStatus({ type: 'success', message: res.data.message });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPasswordStatus({ type: 'error', message: err.response?.data?.message || 'Failed to update password' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // =====================
  // NOTIFICATIONS
  // =====================
  const [notifSettings, setNotifSettings] = useState({
    notif_friend_requests: true,
    notif_task_updates: true,
    notif_habit_reminders: true,
    notif_general: true
  });
  const [isSavingNotifs, setIsSavingNotifs] = useState(false);
  const [isFetchingNotifs, setIsFetchingNotifs] = useState(false);
  const [notifStatus, setNotifStatus] = useState('');

  useEffect(() => {
    if (activeTab === 'Notifications') {
      fetchSettings();
    }
  }, [activeTab]);

  const fetchSettings = async () => {
    setIsFetchingNotifs(true);
    try {
      const res = await API.get('/user/settings');
      if (res.data && res.data.settings) {
        setNotifSettings(res.data.settings);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsFetchingNotifs(false);
    }
  };

  const handleNotifToggle = async (key) => {
    const updated = { ...notifSettings, [key]: !notifSettings[key] };
    setNotifSettings(updated);
    setIsSavingNotifs(true);
    setNotifStatus('');
    try {
      await API.put('/user/settings', updated);
      setNotifStatus('Saved!');
      setTimeout(() => setNotifStatus(''), 2000);
    } catch (err) {
      console.error(err);
      setNotifStatus('Failed to save');
    } finally {
      setIsSavingNotifs(false);
    }
  };

  // =====================
  // PRIVACY & SECURITY
  // =====================
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    if (window.confirm("WARNING: Are you absolutely sure you want to permanently delete your account? This action cannot be undone.")) {
      setIsDeleting(true);
      try {
        await API.delete('/user/account');
        if (onLogout) onLogout();
      } catch (err) {
        console.error(err);
        alert('Failed to delete account. Please try again later.');
        setIsDeleting(false);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your account preferences and application settings.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Settings Sidebar */}
        <div className="w-full md:w-64 shrink-0">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.name;
              return (
                <button
                  key={tab.name}
                  onClick={() => setActiveTab(tab.name)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`} />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Settings Content */}
        <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] p-6 md:p-8 min-h-[400px]">
          
          {/* ACCOUNT TAB */}
          {activeTab === 'Account' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Account Details</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Your basic profile information.</p>
              </div>

              <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="h-12 w-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xl shadow-md">
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{user?.name}</h3>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <Key className="h-4 w-4 text-indigo-500" />
                  Change Password
                </h3>

                {passwordStatus.message && (
                  <div className={`p-3 mb-4 rounded-lg text-xs font-semibold flex items-center gap-2 ${passwordStatus.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    {passwordStatus.type === 'error' ? <XCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                    {passwordStatus.message}
                  </div>
                )}

                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Current Password</label>
                    <input 
                      type="password" 
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                    <input 
                      type="password" 
                      required
                      minLength={6}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Confirm New Password</label>
                    <input 
                      type="password" 
                      required
                      minLength={6}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" 
                    />
                  </div>
                  <button 
                    disabled={isUpdatingPassword}
                    type="submit" 
                    className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {isUpdatingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Update Password
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === 'Notifications' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Notification Preferences</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Control which alerts you want to receive.</p>
                </div>
                {notifStatus && <span className="text-xs font-bold text-emerald-500">{notifStatus}</span>}
              </div>

              {isFetchingNotifs ? (
                <div className="flex justify-center py-10"><Loader2 className="h-8 w-8 text-indigo-500 animate-spin" /></div>
              ) : (
                <div className="space-y-4">
                  {[
                    { id: 'notif_friend_requests', title: 'Friend Requests', desc: 'Get notified when someone wants to connect.' },
                    { id: 'notif_task_updates', title: 'Task Updates', desc: 'Alerts for task deadlines and shared assignments.' },
                    { id: 'notif_habit_reminders', title: 'Habit Reminders', desc: 'Daily reminders to maintain your habit streaks.' },
                    { id: 'notif_general', title: 'General Notifications', desc: 'System updates and promotional messages.' }
                  ].map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{item.title}</h4>
                        <p className="text-[10px] text-slate-500">{item.desc}</p>
                      </div>
                      <button 
                        disabled={isSavingNotifs}
                        onClick={() => handleNotifToggle(item.id)}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${notifSettings[item.id] ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                      >
                        <span className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${notifSettings[item.id] ? 'translate-x-2' : '-translate-x-2'}`} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* APPEARANCE TAB */}
          {activeTab === 'Appearance' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Appearance</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Customize how TaskMate looks on your device.</p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Theme Preference</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Switch between Light and Dark mode.</p>
                  </div>
                  
                  <button
                    onClick={toggleTheme}
                    className="relative flex items-center w-16 h-8 rounded-full bg-slate-200 dark:bg-slate-700 transition-colors duration-300 focus:outline-none"
                  >
                    <span className="sr-only">Toggle Theme</span>
                    <motion.div
                      layout
                      initial={false}
                      animate={{ x: theme === 'dark' ? 32 : 4 }}
                      className="absolute flex items-center justify-center w-6 h-6 bg-white rounded-full shadow-sm"
                    >
                      {theme === 'dark' ? <Moon className="w-3.5 h-3.5 text-slate-700" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
                    </motion.div>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* PRIVACY & SECURITY TAB */}
          {activeTab === 'Privacy & Security' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Privacy & Security</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your active sessions and data.</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Session Management</h4>
                    <p className="text-[10px] text-slate-500">Sign out of your account on this device.</p>
                  </div>
                  <button 
                    onClick={onLogout}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>

                <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-xl border border-red-100 dark:border-red-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-red-700 dark:text-red-400">Delete Account</h4>
                    <p className="text-[10px] text-red-600 dark:text-red-300/70">Permanently delete your data and account.</p>
                  </div>
                  <button 
                    disabled={isDeleting}
                    onClick={handleDeleteAccount}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-70"
                  >
                    {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    Delete Account
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* DEVICES TAB */}
          {activeTab === 'Devices' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center h-full py-12 text-center">
              <div className="h-16 w-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                <Smartphone className="h-8 w-8 text-slate-300 dark:text-slate-600" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Devices</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">Device and session management is not available yet.</p>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
