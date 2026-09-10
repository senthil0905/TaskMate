import React from 'react';
import { Mail, Calendar, Check, X } from 'lucide-react';

export default function InvitationsPanel({ invitations, onAccept, onDecline }) {
  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-50">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-indigo-600" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Event Invitations</h3>
        </div>
        <span className="text-[10px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-100">
          {invitations.length} Pending
        </span>
      </div>

      {invitations.length === 0 ? (
        <div className="text-center py-6 text-slate-400 text-xs">
          No pending event invitations.
        </div>
      ) : (
        <div className="space-y-3">
          {invitations.map((invite) => (
            <div key={invite.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-xl space-y-2.5">
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{invite.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Hosted by <span className="font-semibold text-slate-700 dark:text-slate-200">{invite.host}</span></p>
              </div>

              <div className="flex items-center gap-4 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-slate-400" />
                  {invite.date}
                </span>
                <span>{invite.time}</span>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => onAccept(invite.id)}
                  className="flex-1 flex items-center justify-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Check className="h-3 w-3" />
                  Accept
                </button>
                <button
                  onClick={() => onDecline(invite.id)}
                  className="flex-1 flex items-center justify-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 font-semibold text-xs py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="h-3 w-3" />
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
