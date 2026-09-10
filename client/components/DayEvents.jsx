import React from 'react';
import { Clock, Eye, EyeOff, Lock, User, CheckCircle2, AlertCircle } from 'lucide-react';

export default function DayEvents({ selectedDate, events }) {
  // Format Date for UI (e.g. "August 06, 2026")
  const formatDate = (dateStr) => {
    const options = { month: 'long', day: 'numeric', year: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  };

  // Filter events for the selected date and sort chronologically
  const dayEvents = events
    .filter(e => e.date === selectedDate)
    .sort((a, b) => a.start.localeCompare(b.start));

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)] h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Events</h3>
            <p className="text-xs text-slate-400 mt-0.5">{formatDate(selectedDate)}</p>
          </div>
          <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md">
            {dayEvents.length} {dayEvents.length === 1 ? 'Event' : 'Events'}
          </span>
        </div>

        {dayEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-full text-slate-400 mb-3">
              <Clock className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">No events scheduled</p>
            <p className="text-xs text-slate-400 max-w-[200px] mt-1">This day is completely clear of commitments.</p>
          </div>
        ) : (
          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
            {dayEvents.map((event) => {
              const isPrivate = event.visibility === 'private';
              const isMine = event.owner === 'You';
              const isShared = event.owner === 'Shared Event';
              
              // Determine card colors based on category
              let colorClasses = 'border-l-4 border-blue-500 bg-blue-50/30';
              let tagColor = 'bg-blue-100/50 text-blue-700';
              if (isShared) {
                colorClasses = 'border-l-4 border-purple-500 bg-purple-50/30';
                tagColor = 'bg-purple-100/50 text-purple-700';
              } else if (!isMine) {
                colorClasses = 'border-l-4 border-emerald-500 bg-emerald-50/30';
                tagColor = 'bg-emerald-100/50 text-emerald-700';
              }

              // Time formatting
              const formatTime = (timeStr) => {
                const [hours, minutes] = timeStr.split(':');
                const hourNum = parseInt(hours);
                const ampm = hourNum >= 12 ? 'PM' : 'AM';
                const formattedHour = hourNum % 12 || 12;
                return `${formattedHour}:${minutes} ${ampm}`;
              };

              return (
                <div 
                  key={event.id}
                  className={`p-4 rounded-xl border border-slate-100 dark:border-slate-800/50 flex flex-col gap-2 transition-all hover:translate-x-1 ${colorClasses}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {formatTime(event.start)} - {formatTime(event.end)}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-slate-900/80 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-1">
                      {isPrivate ? <Lock className="h-2.5 w-2.5" /> : <Eye className="h-2.5 w-2.5" />}
                      {event.visibility}
                    </span>
                  </div>

                  {/* Private vs Non-private view */}
                  {isPrivate && !isMine ? (
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 italic">Busy</h4>
                      <p className="text-xs text-slate-400">Details are private</p>
                    </div>
                  ) : (
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{event.title}</h4>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${tagColor}`}>
                          {event.owner}
                        </span>
                        {event.members && (
                          <div className="flex -space-x-1.5 overflow-hidden">
                            {event.members.map((m, idx) => (
                              <div 
                                key={m}
                                title={m}
                                className="h-4 w-4 rounded-full bg-slate-200 border border-white text-[8px] font-extrabold flex items-center justify-center text-slate-700 dark:text-slate-200"
                              >
                                {m.charAt(0)}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="text-[10px] text-slate-400 flex items-center gap-1.5 pt-4 border-t border-slate-50 mt-4">
        <Info className="h-3.5 w-3.5" />
        <span>Private events display as "Busy" to other workspace members.</span>
      </div>
    </div>
  );
}
