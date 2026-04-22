import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Shield, Search, Filter, Edit3, Trash2,
  AlertCircle, RefreshCw, X, Download, ArrowUpDown,
} from 'lucide-react';
import { fetchComplaints, updateComplaint, deleteComplaint, exportToCSV } from '../api/complaints';
import ComplaintCard from '../components/ComplaintCard';

const STATUSES   = ['All', 'Pending', 'In Progress', 'Resolved'];
const CATEGORIES = ['All', 'Academic', 'Infrastructure', 'Admin', 'Hostel', 'Other'];
const PRIORITIES = ['All', 'High', 'Medium', 'Low'];

/* ─── Update Modal ──────────────────────────────────────────────────────────── */
function UpdateModal({ complaint, onClose, onSave }) {
  const [status,   setStatus]   = useState(complaint.status);
  const [priority, setPriority] = useState(complaint.priority || 'Medium');
  const [remark,   setRemark]   = useState(complaint.adminRemarks || '');
  const [loading,  setLoading]  = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try   { await onSave(complaint.complaintId, { status, adminRemarks: remark, priority }); onClose(); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md">

        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Edit3 size={16} className="text-blue-500" />
            Update Complaint
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={18} /></button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium uppercase tracking-wide">Student</p>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{complaint.studentName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium uppercase tracking-wide">Description</p>
            <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">{complaint.description}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block uppercase tracking-wide">Status</label>
              <select value={status} onChange={e => setStatus(e.target.value)}
                className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100">
                {['Pending', 'In Progress', 'Resolved'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block uppercase tracking-wide">Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value)}
                className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100">
                {['Low', 'Medium', 'High'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block uppercase tracking-wide">Admin Remarks</label>
            <textarea
              value={remark} onChange={(e) => setRemark(e.target.value)} rows={3}
              placeholder="Add a remark for the student…"
              className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button onClick={onClose} className="flex-1 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} disabled={loading}
            className="flex-1 bg-[#1a3a6c] text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-[#15336b] transition-colors disabled:opacity-60">
            {loading ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Admin Panel ────────────────────────────────────────────────────────────── */
export default function AdminPanel() {
  const [complaints, setComplaints] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [selected,   setSelected]   = useState(null);

  // Filter state — all server-side
  const [search,          setSearch]          = useState('');
  const [statusFilter,    setStatusFilter]    = useState('All');
  const [categoryFilter,  setCategoryFilter]  = useState('All');
  const [priorityFilter,  setPriorityFilter]  = useState('All');
  const [sort,            setSort]            = useState('desc');

  const debounceRef = useRef(null);

  // Build query params for the backend
  const buildParams = useCallback((overrides = {}) => {
    const params = {
      sort:     overrides.sort            ?? sort,
      search:   overrides.search          ?? (search || undefined),
      status:   (overrides.statusFilter   ?? statusFilter)   === 'All' ? undefined : (overrides.statusFilter   ?? statusFilter),
      category: (overrides.categoryFilter ?? categoryFilter) === 'All' ? undefined : (overrides.categoryFilter ?? categoryFilter),
      priority: (overrides.priorityFilter ?? priorityFilter) === 'All' ? undefined : (overrides.priorityFilter ?? priorityFilter),
    };
    return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined));
  }, [sort, search, statusFilter, categoryFilter, priorityFilter]);

  const load = useCallback(async (params) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchComplaints(params ?? buildParams());
      setComplaints(res.data);
    } catch {
      setError('Failed to load complaints. Ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  // Initial load
  useEffect(() => { load(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced search: re-fetch 300ms after user stops typing
  const handleSearchChange = (val) => {
    setSearch(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      load({ ...buildParams(), search: val || undefined });
    }, 300);
  };

  // Instant filter change
  const handleFilterChange = (key, val) => {
    if (key === 'statusFilter')   setStatusFilter(val);
    if (key === 'categoryFilter') setCategoryFilter(val);
    if (key === 'priorityFilter') setPriorityFilter(val);
    if (key === 'sort')           setSort(val);
    const override = { [key]: val };
    load(buildParams(override));
  };

  const handleUpdate = async (id, updates) => {
    await updateComplaint(id, updates);
    setComplaints((prev) =>
      prev.map((c) => c.complaintId === id ? { ...c, ...updates } : c)
    );
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this complaint permanently?')) return;
    await deleteComplaint(id);
    setComplaints((prev) => prev.filter((c) => c.complaintId !== id));
  };

  const handleExportCSV = () => {
    if (!complaints.length) return;
    exportToCSV(complaints, `complaints_${new Date().toISOString().slice(0,10)}.csv`);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Shield size={18} className="text-blue-600" />
          Admin Panel
          <span className="text-xs font-normal text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">
            {complaints.length} complaint{complaints.length !== 1 ? 's' : ''}
          </span>
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            disabled={!complaints.length}
            title="Export current list to CSV"
            className="flex items-center gap-1.5 text-sm bg-green-600 hover:bg-green-700 disabled:opacity-40 text-white font-medium px-3 py-2 rounded-lg transition-colors"
          >
            <Download size={14} />
            Export CSV
          </button>
          <button
            onClick={() => load(buildParams())}
            className="flex items-center gap-1.5 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 font-medium"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex flex-wrap gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-52">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by name or description…"
            className="w-full border border-slate-300 dark:border-slate-600 rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
          />
        </div>

        {/* Status */}
        <select
          value={statusFilter}
          onChange={(e) => handleFilterChange('statusFilter', e.target.value)}
          className="border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
        >
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>

        {/* Category */}
        <select
          value={categoryFilter}
          onChange={(e) => handleFilterChange('categoryFilter', e.target.value)}
          className="border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
        >
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>

        {/* Priority */}
        <select
          value={priorityFilter}
          onChange={(e) => handleFilterChange('priorityFilter', e.target.value)}
          className="border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
        >
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>

        {/* Sort by Date */}
        <button
          onClick={() => handleFilterChange('sort', sort === 'desc' ? 'asc' : 'desc')}
          title={sort === 'desc' ? 'Showing Newest First — click for Oldest First' : 'Showing Oldest First — click for Newest First'}
          className="flex items-center gap-1.5 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
        >
          <ArrowUpDown size={14} />
          {sort === 'desc' ? 'Newest First' : 'Oldest First'}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-5 text-red-700 dark:text-red-400 flex gap-3">
          <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
        </div>
      ) : complaints.length === 0 ? (
        <div className="text-center py-16 text-slate-400 dark:text-slate-500">
          <Filter size={32} className="mx-auto mb-3 opacity-50" />
          <p className="font-medium">No complaints match your filters.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {complaints.map((c) => (
            <div key={c.complaintId} className="relative group">
              <ComplaintCard complaint={c} />
              {/* Hover action buttons */}
              <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => setSelected(c)} title="Edit"
                  className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 p-1.5 rounded-lg shadow-sm"
                >
                  <Edit3 size={13} />
                </button>
                <button
                  onClick={() => handleDelete(c.complaintId)} title="Delete"
                  className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 p-1.5 rounded-lg shadow-sm"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Update Modal */}
      {selected && (
        <UpdateModal
          complaint={selected}
          onClose={() => setSelected(null)}
          onSave={handleUpdate}
        />
      )}
    </div>
  );
}
