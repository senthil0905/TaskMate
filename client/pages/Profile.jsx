import React, { useState, useEffect, useRef } from 'react';
import { User, Mail, Lock, Camera, Save, CheckCircle2 } from 'lucide-react';
import API from '../services/api';

export default function Profile({ user, setUser }) {
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    bio: '',
    profile_image: ''
  });

  const [previewImage, setPreviewImage] = useState('');

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    // Load locally-stored profile image first (instant preview on mount)
    const savedImage = localStorage.getItem('profile_image_preview');
    if (savedImage) {
      setPreviewImage(savedImage);
      setFormData(prev => ({ ...prev, profile_image: savedImage }));
    }
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await API.get('/user/profile');
      if (res.data.success) {
        const u = res.data.user;
        const savedImage = localStorage.getItem('profile_image_preview');
        const imageToUse = savedImage || u.profile_image || '';
        setPreviewImage(imageToUse);
        setFormData({
          name: u.name || '',
          email: u.email || '',
          bio: u.bio || '',
          profile_image: imageToUse
        });
      }
    } catch (err) {
      console.error("Failed to load profile", err);
    } finally {
      setLoading(false);
    }
  };

  // Handle file selection — convert to base64 data URL for preview + localStorage
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setPreviewImage(dataUrl);
      setFormData(prev => ({ ...prev, profile_image: dataUrl }));
      localStorage.setItem('profile_image_preview', dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleProfileChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    setPasswordError('');
  };

  const submitProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccess(false);
    try {
      const res = await API.put('/user/profile', formData);
      if (res.data.success) {
        setProfileSuccess(true);
        if (setUser) {
          setUser({ ...user, name: formData.name, profile_image: formData.profile_image });
        }
        setTimeout(() => setProfileSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    
    setSavingPassword(true);
    setPasswordSuccess(false);
    try {
      const res = await API.put('/user/password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      if (res.data.success) {
        setPasswordSuccess(true);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => setPasswordSuccess(false), 3000);
      }
    } catch (err) {
      setPasswordError(err.response?.data?.message || "Failed to update password");
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-slate-400 animate-pulse text-sm font-semibold">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">Your Profile</h1>
        <p className="text-sm text-slate-400">Manage your personal information and security settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Details Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={submitProfile} className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <User className="h-4 w-4 text-indigo-600" />
              Personal Details
            </h3>

            <div className="flex flex-col sm:flex-row gap-6">
              {/* Avatar upload column */}
              <div className="shrink-0 flex flex-col items-center gap-3">
                <div 
                  className="h-24 w-24 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center overflow-hidden relative cursor-pointer group"
                  onClick={() => fileInputRef.current?.click()}
                  title="Click to change profile picture"
                >
                  {previewImage ? (
                    <img src={previewImage} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-indigo-300 font-bold text-3xl">
                      {formData.name ? formData.name.charAt(0).toUpperCase() : '?'}
                    </span>
                  )}
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
                    <Camera className="h-6 w-6 text-white" />
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-medium">Click to change</span>
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageSelect}
                />
              </div>

              {/* Form fields column */}
              <div className="flex-1 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input 
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleProfileChange}
                        required
                        className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input 
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleProfileChange}
                        required
                        className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Bio</label>
                  <textarea 
                    name="bio"
                    value={formData.bio}
                    onChange={handleProfileChange}
                    placeholder="Tell us a little about yourself..."
                    rows="3"
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all resize-none"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  {profileSuccess ? (
                    <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-lg">
                      <CheckCircle2 className="h-4 w-4" /> Profile Updated
                    </span>
                  ) : <div />}
                  <button 
                    type="submit"
                    disabled={savingProfile}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-70"
                  >
                    <Save className="h-4 w-4" />
                    {savingProfile ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Security / Password Form */}
        <div className="space-y-6">
          <form onSubmit={submitPassword} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <Lock className="h-4 w-4 text-purple-600" />
              Security
            </h3>

            {passwordError && (
              <div className="bg-red-50 text-red-600 text-xs font-semibold p-3 rounded-lg border border-red-100">
                {passwordError}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Current Password</label>
                <input 
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-purple-500 focus:bg-white dark:bg-slate-900 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">New Password</label>
                <input 
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  required
                  minLength={6}
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-purple-500 focus:bg-white dark:bg-slate-900 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Confirm New Password</label>
                <input 
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  required
                  minLength={6}
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-purple-500 focus:bg-white dark:bg-slate-900 transition-all"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <button 
                type="submit"
                disabled={savingPassword}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-70"
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
              {passwordSuccess && (
                <span className="text-xs font-semibold text-emerald-600 flex items-center justify-center gap-1.5 bg-emerald-50 px-3 py-2 rounded-xl">
                  <CheckCircle2 className="h-4 w-4" /> Password Changed
                </span>
              )}
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
