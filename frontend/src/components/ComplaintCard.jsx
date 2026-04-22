import React from 'react';
import { CheckCircle, Clock, AlertCircle, FileText, Paperclip, Flame } from 'lucide-react';

const STATUS_CONFIG = {
  'Pending':     { icon: AlertCircle, color: 'text-amber-500',  bg: 'bg-amber-50   dark:bg-amber-900/20',  border: 'border-amber-200  dark:border-amber-800',  badge: 'bg-amber-100  text-amber-700  dark:bg-amber-900/30 dark:text-amber-400'  },
  'In Progress': { icon: Clock,       color: 'text-blue-500',   bg: 'bg-blue-50    dark:bg-blue-900/20',   border: 'border-blue-200   dark:border-blue-800',   badge: 'bg-blue-100   text-blue-700   dark:bg-blue-900/30  dark:text-blue-400'   },
  'Resolved':    { icon: CheckCircle, color: 'text-green-500',  bg: 'bg-green-50   dark:bg-green-900/20',  border: 'border-green-200  dark:border-green-800',  badge: 'bg-green-100  text-green-700  dark:bg-green-900/30 dark:text-green-400'  },
};

const CATEGORY_COLOR = {
  Academic:       'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  Infrastructure: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  Admin:          'bg-teal-100   text-teal-700   dark:bg-teal-900/30   dark:text-teal-400',
  Hostel:         'bg-pink-100   text-pink-700   dark:bg-pink-900/30   dark:text-pink-400',
  Other:          'bg-gray-100   text-gray-600   dark:bg-gray-700/50   dark:text-gray-400',
};

const PRIORITY_CONFIG = {
  High:   { color: 'text-red-600   dark:text-red-400',   bg: 'bg-red-100   dark:bg-red-900/30',   dot: 'bg-red-500'   },
  Medium: { color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-900/30', dot: 'bg-amber-500' },
  Low:    { color: 'text-slate-500 dark:text-slate-400', bg: 'bg-slate-100 dark:bg-slate-700/50', dot: 'bg-slate-400' },
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function ComplaintCard({ complaint, onSelect }) {
  const cfg  = STATUS_CONFIG[complaint.status]  ?? STATUS_CONFIG['Pending'];
  const pcfg = PRIORITY_CONFIG[complaint.priority] ?? PRIORITY_CONFIG['Medium'];
  const { icon: Icon, bg, border, badge, color } = cfg;

  return (
    <div
      onClick={() => onSelect && onSelect(complaint)}
      className={`border ${border} ${bg} rounded-xl p-5 cursor-pointer
        hover:shadow-md hover:-translate-y-0.5 transition-all duration-200`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <Icon size={16} className={`${color} flex-shrink-0`} />
          <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm truncate">
            {complaint.studentName}
          </span>
        </div>
        <span className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${badge}`}>
          {complaint.status}
        </span>
      </div>

      {/* Category + Priority + ID */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${CATEGORY_COLOR[complaint.category]}`}>
          {complaint.category}
        </span>
        {/* Priority badge */}
        <span className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${pcfg.bg} ${pcfg.color}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${pcfg.dot}`} />
          {complaint.priority}
        </span>
        <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
          #{complaint.complaintId?.slice(0, 8)}
        </span>
      </div>

      {/* Description */}
      <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 mb-3">
        {complaint.description}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 flex-wrap gap-1">
        <span>{formatDate(complaint.timestamp)}</span>
        <div className="flex items-center gap-2">
          {complaint.attachmentUrl && (
            <span className="flex items-center gap-1 text-indigo-400">
              <Paperclip size={11} /> Attachment
            </span>
          )}
          {complaint.adminRemarks && (
            <span className="flex items-center gap-1 text-blue-400">
              <FileText size={11} /> Remark added
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
