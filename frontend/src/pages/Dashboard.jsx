import React, { useState, useEffect, useCallback } from 'react';
import { TrendingUp, AlertCircle, Clock, CheckCircle, FileText, RefreshCw } from 'lucide-react';
import { fetchStats, fetchComplaints } from '../api/complaints';
import ComplaintCard from '../components/ComplaintCard';

const StatCard = ({ label, value, icon: Icon, color, bg, border }) => (
  <div className={`${bg} ${border} border rounded-xl p-5 shadow-sm flex items-center gap-4`}>
    <div className={`${color} bg-white dark:bg-slate-700 p-3 rounded-xl shadow-sm`}>
      <Icon size={22} />
    </div>
    <div>
      <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{label}</p>
    </div>
  </div>
);

export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [recent,  setRecent]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else           setLoading(true);
    setError('');
    try {
      const [s, c] = await Promise.all([fetchStats(), fetchComplaints({ sort: 'desc' })]);
      setStats(s.data);
      setRecent(c.data.slice(0, 6));
    } catch {
      setError('Could not connect to the backend. Make sure the server is running on port 5000.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
    </div>
  );

  if (error) return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-red-700 dark:text-red-400 flex gap-3 items-start">
      <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold">Connection Error</p>
        <p className="text-sm mt-1">{error}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">

      {/* Overview Header with Refresh */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <TrendingUp size={18} className="text-blue-600" />
          Overview
        </h2>
        <button
          onClick={() => load(true)}
          disabled={refreshing}
          className="flex items-center gap-1.5 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium disabled:opacity-50 transition-colors"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Complaints" value={stats.total}      icon={FileText}    color="text-slate-600 dark:text-slate-300" bg="bg-slate-50 dark:bg-slate-800"  border="border-slate-200 dark:border-slate-700" />
        <StatCard label="Pending"          value={stats.pending}    icon={AlertCircle} color="text-amber-500"                     bg="bg-amber-50 dark:bg-amber-900/20" border="border-amber-200 dark:border-amber-800" />
        <StatCard label="In Progress"      value={stats.inProgress} icon={Clock}       color="text-blue-500"                      bg="bg-blue-50 dark:bg-blue-900/20"   border="border-blue-200 dark:border-blue-800"  />
        <StatCard label="Resolved"         value={stats.resolved}   icon={CheckCircle} color="text-green-500"                     bg="bg-green-50 dark:bg-green-900/20" border="border-green-200 dark:border-green-800" />
      </div>

      {/* Category Breakdown */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
        <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-4 text-sm uppercase tracking-wide">
          By Category
        </h3>
        <div className="space-y-3">
          {Object.entries(stats.byCategory).map(([cat, count]) => {
            const pct = stats.total ? Math.round((count / stats.total) * 100) : 0;
            return (
              <div key={cat}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">{cat}</span>
                  <span className="text-slate-500 dark:text-slate-400">{count} ({pct}%)</span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1a3a6c] dark:bg-blue-500 rounded-full transition-all duration-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Complaints */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
          <Clock size={18} className="text-blue-600" />
          Recent Complaints
        </h2>
        {recent.length === 0 ? (
          <p className="text-slate-400 dark:text-slate-500 text-sm text-center py-8">No complaints yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {recent.map((c) => <ComplaintCard key={c.complaintId} complaint={c} />)}
          </div>
        )}
      </div>

    </div>
  );
}
