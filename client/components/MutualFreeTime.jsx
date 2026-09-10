import React from 'react';
import { Star, Clock } from 'lucide-react';

export default function MutualFreeTime({ selectedDate, events, friends }) {
  
  // Algorithm to find mutual free time
  // We check the window from 09:00 to 18:00 (working hours)
  // Divide into 30 minute blocks: index 0 to 17.
  const findOverlap = () => {
    const slots = Array(18).fill(true); // true means free
    const startHour = 9;
    
    // Get all events for anyone on selectedDate
    const dayEvents = events.filter(e => e.date === selectedDate);
    
    dayEvents.forEach(event => {
      const [sH, sM] = event.start.split(':').map(Number);
      const [eH, eM] = event.end.split(':').map(Number);
      
      const startSlot = (sH - startHour) * 2 + (sM >= 30 ? 1 : 0);
      const endSlot = (eH - startHour) * 2 + (eM >= 30 ? 1 : 0);
      
      for (let i = Math.max(0, startSlot); i < Math.min(slots.length, endSlot); i++) {
        slots[i] = false; // Blocked
      }
    });

    // Find contiguous free blocks
    const freeBlocks = [];
    let currentBlock = null;

    for (let i = 0; i < slots.length; i++) {
      if (slots[i]) {
        const slotTimeH = startHour + Math.floor(i / 2);
        const slotTimeM = (i % 2) * 30;
        const timeStr = `${slotTimeH.toString().padStart(2, '0')}:${slotTimeM.toString().padStart(2, '0')}`;
        
        if (currentBlock === null) {
          currentBlock = { start: timeStr, end: '' };
        }
      } else {
        if (currentBlock !== null) {
          const slotTimeH = startHour + Math.floor(i / 2);
          const slotTimeM = (i % 2) * 30;
          currentBlock.end = `${slotTimeH.toString().padStart(2, '0')}:${slotTimeM.toString().padStart(2, '0')}`;
          freeBlocks.push(currentBlock);
          currentBlock = null;
        }
      }
    }

    if (currentBlock !== null) {
      currentBlock.end = "18:00";
      freeBlocks.push(currentBlock);
    }

    return freeBlocks;
  };

  const freeTimeBlocks = findOverlap();

  // Time formatting helper
  const formatTimeStr = (time24) => {
    const [h, m] = time24.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedH = h % 12 || 12;
    return `${formattedH}:${m.toString().padStart(2, '0')} ${ampm}`;
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-50">
        <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Mutual Free Time</h3>
      </div>

      {freeTimeBlocks.length === 0 ? (
        <div className="p-4 bg-red-50/50 border border-red-100 rounded-xl text-center">
          <p className="text-sm font-semibold text-red-600">No common free time today.</p>
          <p className="text-xs text-red-400 mt-0.5">Schedules are fully occupied between 9 AM and 6 PM.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-slate-400">Available time slots for collaborative sync sessions:</p>
          <div className="space-y-2">
            {freeTimeBlocks.map((block, idx) => (
              <div key={idx} className="p-3 bg-emerald-50/40 border border-emerald-100/50 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-emerald-600" />
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {formatTimeStr(block.start)} - {formatTimeStr(block.end)}
                  </span>
                </div>
                <div className="text-[10px] font-semibold text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded-full">
                  All Free
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-50">
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Available Participants</p>
            <div className="flex gap-1.5 flex-wrap">
              <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-300">You</span>
              {friends.map(f => (
                <span key={f.name} className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-300">{f.name}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
