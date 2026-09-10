import React from 'react';
import { Users } from 'lucide-react';

export default function FriendsSchedule({ selectedDate, events, friends }) {
  
  // Calculate status for each friend on the selected date
  const getFriendStatus = (friendName) => {
    // Look for events on this date owned by this friend
    const friendEvents = events.filter(e => e.date === selectedDate && e.owner === friendName);
    
    if (friendEvents.length === 0) {
      return { status: 'Free', time: '' };
    }
    
    // Grab the first event or sorted earliest event
    const sorted = friendEvents.sort((a, b) => a.start.localeCompare(b.start))[0];
    
    // Time formatting helper
    const formatTime = (timeStr) => {
      const [hours, minutes] = timeStr.split(':');
      const hourNum = parseInt(hours);
      const ampm = hourNum >= 12 ? 'PM' : 'AM';
      const formattedHour = hourNum % 12 || 12;
      return `${formattedHour}:${minutes} ${ampm}`;
    };

    const isPrivate = sorted.visibility === 'private';
    const displayTitle = isPrivate ? 'Busy' : sorted.title;

    return {
      status: displayTitle,
      time: formatTime(sorted.start)
    };
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-50">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Friends' Schedule</h3>
          <p className="text-xs text-slate-400 mt-0.5">Availability of connected friends today</p>
        </div>
        <Users className="h-5 w-5 text-slate-400" />
      </div>

      <div className="space-y-4">
        {friends.map((friend) => {
          const current = getFriendStatus(friend.name);
          const isFree = current.status === 'Free';
          
          return (
            <div key={friend.name} className="flex items-center justify-between p-2 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800/50 rounded-xl transition-colors">
              <div className="flex items-center gap-3">
                <div className={`h-9 w-9 rounded-xl ${isFree ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400' : 'bg-indigo-600 text-white'} flex items-center justify-center font-bold text-sm shadow-sm`}>
                  {friend.avatar}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{friend.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{friend.email}</p>
                </div>
              </div>

              <div className="text-right">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  isFree 
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400' 
                    : 'bg-indigo-50 text-indigo-600'
                }`}>
                  {current.status}
                </span>
                {current.time && (
                  <p className="text-[10px] text-slate-400 mt-0.5">{current.time}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
