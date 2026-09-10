import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Search, 
  UserPlus, 
  UserMinus, 
  Check, 
  X, 
  MessageSquare, 
  Calendar, 
  Flame, 
  ArrowRight, 
  Bell, 
  UserCheck, 
  Clock, 
  Activity, 
  Target 
} from 'lucide-react';
import API from '../services/api';

export default function Friends() {
  const [friends, setFriends] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Drawer state
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [friendProgress, setFriendProgress] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Fetch Friends and Requests
  const fetchFriendsData = async () => {
    try {
      const res = await API.get('/friends');
      if (res.data) {
        setFriends(res.data.friends || []);
        setIncomingRequests(res.data.incomingRequests || []);
        setOutgoingRequests(res.data.outgoingRequests || []);
      }
    } catch (err) {
      console.error("Failed to fetch friends", err);
    }
  };

  useEffect(() => {
    fetchFriendsData();
  }, []);

  // Live User Search
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchQuery.trim()) {
        performSearch();
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const performSearch = async () => {
    setIsSearching(true);
    try {
      const res = await API.get(`/friends/search?q=${searchQuery}`);
      if (res.data && res.data.users) {
        setSearchResults(res.data.users);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  // Actions
  const handleSendRequest = async (receiverId) => {
    try {
      await API.post('/friends/request', { receiver_id: receiverId });
      fetchFriendsData();
      if (searchQuery) performSearch(); // update search button state
    } catch (err) {
      console.error(err);
      alert("Failed to send friend request");
    }
  };

  const handleUpdateRequest = async (requestId, status) => {
    try {
      await API.patch(`/friends/request/${requestId}`, { status });
      fetchFriendsData();
      if (searchQuery) performSearch();
    } catch (err) {
      console.error(err);
      alert(`Failed to ${status.toLowerCase()} request`);
    }
  };

  const handleCancelRequest = async (requestId) => {
    try {
      await API.delete(`/friends/request/${requestId}`);
      fetchFriendsData();
      if (searchQuery) performSearch();
    } catch (err) {
      console.error(err);
      alert("Failed to cancel request");
    }
  };

  const handleRemoveFriend = async (friendUserId) => {
    if (confirm("Are you sure you want to remove this friend?")) {
      try {
        await API.delete(`/friends/${friendUserId}`);
        fetchFriendsData();
        if (searchQuery) performSearch();
        setIsDrawerOpen(false);
      } catch (err) {
        console.error(err);
        alert("Failed to remove friend");
      }
    }
  };

  // Open Drawer Details
  const handleOpenDrawer = async (friend) => {
    setSelectedFriend(friend);
    setIsDrawerOpen(true);
    setFriendProgress(null);
    try {
      const res = await API.get(`/friends/progress/${friend.user_id}`);
      if (res.data && res.data.progress) {
        setFriendProgress(res.data.progress);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Streaks & Mock values
  const getMockDetails = (name) => {
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const online = hash % 2 === 0;
    const mood = online ? ["Coding 🚀", "Focusing 🎯", "Chilling ☕", "In a meeting 💼"][hash % 4] : "Offline";
    const streak = (hash % 15) + 3;
    const bio = `Productivity enthusiast. Current goal: Build something awesome with MERN.`;
    return { online, mood, streak, bio };
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">Friends Circle</h1>
          <p className="text-sm text-slate-400">Manage connections, view progress, and co-ordinate mutual schedules.</p>
        </div>
      </div>

      {/* Friends Dashboard Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { title: 'Total Friends', value: friends.length, color: 'text-indigo-600 bg-indigo-50 border-indigo-100/50', icon: Users },
          { title: 'Pending Requests', value: incomingRequests.length, color: 'text-amber-600 bg-amber-50 border-amber-100/50', icon: Bell },
          { title: 'Online Friends', value: friends.filter(f => getMockDetails(f.name).online).length, color: 'text-emerald-600 bg-emerald-50 border-emerald-100/50', icon: Activity },
          { title: 'Shared Events', value: 3, color: 'text-purple-600 bg-purple-50 border-purple-100/50', icon: Calendar },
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

      {/* Search Friends Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Live search & Pending requests list */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Friend Search box */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Add Friends</h3>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users by name or email..."
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl pl-9.5 pr-4 py-2 text-xs focus:outline-none focus:border-indigo-500 focus:bg-white dark:bg-slate-900 transition-all"
              />
            </div>

            {/* Search results */}
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {searchQuery.trim() && searchResults.length === 0 && !isSearching && (
                <p className="text-xs text-slate-400 italic text-center py-2">No users found</p>
              )}
              {isSearching && (
                <p className="text-xs text-slate-400 italic text-center py-2">Searching...</p>
              )}
              {searchResults.map((user) => (
                <div key={user.user_id} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-1">{user.name}</p>
                      <p className="text-[10px] text-slate-400 line-clamp-1">{user.email}</p>
                    </div>
                  </div>

                  {/* Actions based on relationship */}
                  {user.relationship === 'none' && (
                    <button
                      onClick={() => handleSendRequest(user.user_id)}
                      className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors cursor-pointer"
                      title="Send Request"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {user.relationship === 'sent' && (
                    <button
                      onClick={() => handleCancelRequest(user.requestId)}
                      className="text-[10px] bg-amber-50 hover:bg-red-50 text-amber-600 hover:text-red-600 px-2 py-1 border border-amber-100 hover:border-red-100 rounded-lg font-semibold transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                  {user.relationship === 'received' && (
                    <button
                      onClick={() => handleUpdateRequest(user.requestId, 'Accepted')}
                      className="p-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors cursor-pointer"
                    >
                      <Check className="h-3 w-3" />
                    </button>
                  )}
                  {user.relationship === 'friends' && (
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">Friend</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Pending Requests Cards */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              Friend Requests
              {incomingRequests.length > 0 && (
                <span className="h-2 w-2 rounded-full bg-amber-500" />
              )}
            </h3>

            {incomingRequests.length === 0 && (
              <p className="text-xs text-slate-400 italic text-center py-4">No incoming requests</p>
            )}

            <div className="space-y-3">
              {incomingRequests.map((request) => (
                <div key={request.request_id} className="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                      {request.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{request.name}</p>
                      <p className="text-[9px] text-slate-400">wants to connect</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleUpdateRequest(request.request_id, 'Accepted')}
                      className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleUpdateRequest(request.request_id, 'Rejected')}
                      className="p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-red-500 rounded-lg transition-all cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Friends List Grid */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">My Friends</h3>
              <span className="text-xs text-slate-400 font-semibold">{friends.length} active</span>
            </div>

            {friends.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Users className="h-10 w-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-semibold">Build your circle</p>
                <p className="text-xs mt-1">Search for friends on the left to start collaborating.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {friends.map((friend) => {
                  const details = getMockDetails(friend.name);
                  return (
                    <motion.div
                      layout
                      key={friend.friend_id}
                      onClick={() => handleOpenDrawer(friend)}
                      className="p-4 bg-slate-50/50 dark:bg-slate-950 hover:bg-indigo-50/30 border border-slate-100 dark:border-slate-800 hover:border-indigo-100/50 rounded-2xl flex flex-col justify-between space-y-3 transition-all duration-200 cursor-pointer relative group"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
                            {friend.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{friend.name}</h4>
                            <p className="text-[10px] text-slate-400 line-clamp-1">{friend.email}</p>
                          </div>
                        </div>

                        {/* Online status tag */}
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          details.online ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${details.online ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                          {details.online ? 'Online' : 'Offline'}
                        </span>
                      </div>

                      {/* Mood and Streak Info */}
                      <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200 dark:border-slate-700/50">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold italic">
                          {details.mood}
                        </span>
                        <span className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-200 text-[10px]">
                          <Flame className="h-3.5 w-3.5 text-orange-500 fill-orange-500" />
                          {details.streak}d streak
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* 4. Friends Profile Drawer Panel (Desktop Slide-over, Mobile Bottom Sheet style) */}
      <AnimatePresence>
        {isDrawerOpen && selectedFriend && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-slate-900 z-50"
            />

            {/* Slide-over Drawer panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 right-0 w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl z-50 p-6 flex flex-col justify-between border-l border-slate-100 dark:border-slate-800"
            >
              
              {/* Drawer Content */}
              <div className="space-y-6">
                
                {/* Header / Profile Card */}
                <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-2xl shadow-md shadow-indigo-100">
                      {selectedFriend.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{selectedFriend.name}</h3>
                      <p className="text-xs text-slate-400">{selectedFriend.email}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsDrawerOpen(false)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 dark:bg-slate-800 rounded-xl text-slate-400 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Friend metrics */}
                <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="text-center space-y-1">
                    <p className="text-[10px] font-medium text-slate-400">Current Streak</p>
                    <p className="text-lg font-extrabold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1">
                      <Flame className="h-5 w-5 text-orange-500 fill-orange-500" />
                      {getMockDetails(selectedFriend.name).streak} days
                    </p>
                  </div>
                  <div className="text-center space-y-1 border-l border-slate-200 dark:border-slate-700">
                    <p className="text-[10px] font-medium text-slate-400">Mutual Status</p>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200 pt-1.5">
                      {getMockDetails(selectedFriend.name).mood}
                    </p>
                  </div>
                </div>

                {/* Bio */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Bio</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50/50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    {getMockDetails(selectedFriend.name).bio}
                  </p>
                </div>

                {/* Progress Stats (Fetched from backend) */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Productivity Activity</h4>
                  
                  {friendProgress ? (
                    <div className="space-y-3 bg-slate-50/50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                      
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <Target className="h-4 w-4 text-indigo-500" />
                          Tasks Completed
                        </span>
                        <span className="font-extrabold text-slate-700 dark:text-slate-200">{friendProgress.completedTasks}</span>
                      </div>

                      <div className="flex items-center justify-between text-xs border-t border-slate-200 dark:border-slate-700/50 pt-2.5">
                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <Activity className="h-4 w-4 text-emerald-500" />
                          Habits Checked
                        </span>
                        <span className="font-extrabold text-slate-700 dark:text-slate-200">{friendProgress.completedHabits}</span>
                      </div>

                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">Loading progress data...</p>
                  )}
                </div>

                {/* Shared Goals / Shared Workspaces Mock */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Recent Collabs</h4>
                  <div className="p-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50/30 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span>Study Session</span>
                    <span className="text-[10px] bg-indigo-50 text-indigo-600 font-bold px-2 py-0.5 rounded-full">Shared</span>
                  </div>
                </div>

              </div>

              {/* Bottom Actions */}
              <div className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-5 mt-6">
                <button
                  onClick={() => {
                    setIsDrawerOpen(false);
                    // Mutual calendar button triggers modal in MutualCalendar.
                    window.location.href = '/mutual-calendar';
                  }}
                  className="w-full flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2.5 rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  <Calendar className="h-4 w-4" />
                  View Mutual Calendar
                </button>
                <button
                  onClick={() => handleRemoveFriend(selectedFriend.user_id)}
                  className="w-full flex items-center justify-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-red-50 text-slate-600 dark:text-slate-300 hover:text-red-600 font-semibold text-xs py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  <UserMinus className="h-4 w-4" />
                  Remove Friend
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
