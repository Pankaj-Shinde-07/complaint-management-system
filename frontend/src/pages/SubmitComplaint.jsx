import React, { useState } from 'react';
import { Send, CheckCircle, AlertCircle, User, Mail, Tag, FileText, Paperclip, X, Flame } from 'lucide-react';
import { createComplaint } from '../api/complaints';

const CATEGORIES = ['Academic', 'Infrastructure', 'Admin', 'Hostel', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High'];

const PRIORITY_STYLE = {
  Low:    'border-slate-300 bg-slate-50   text-slate-600  dark:bg-slate-700 dark:border-slate-600 dark:text-slate-300',
  Medium: 'border-amber-400 bg-amber-50   text-amber-700  dark:bg-amber-900/30 dark:border-amber-600 dark:text-amber-400',
  High:   'border-red-400   bg-red-50     text-red-700    dark:bg-red-900/30   dark:border-red-600   dark:text-red-400',
};

const Field = ({ label, icon: Icon, children, error }) => (
  <div>
    <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
      <Icon size={14} className="text-blue-500" />{label}
    </label>
    {children}
    {error && (
      <p className="text-xs text-red-500 dark:text-red-400 mt-1 flex items-center gap-1">
        <AlertCircle size={11} />{error}
      </p>
    )}
  </div>
);

export default function SubmitComplaint() {
  const [form, setForm]     = useState({ studentName:'', studentEmail:'', category:'', description:'', priority:'Medium' });
  const [errors, setErrors] = useState({});
  const [file, setFile]     = useState(null);
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(null);
  const [apiError, setApiError] = useState('');

  const validate = () => {
    const e = {};
    if (!form.studentName.trim())            e.studentName  = 'Name is required';
    if (!form.category)                      e.category     = 'Please select a category';
    if (!form.description.trim())            e.description  = 'Description is required';
    if (form.description.trim().length < 20) e.description  = 'Please provide more detail (min 20 characters)';
    if (form.studentEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.studentEmail))
      e.studentEmail = 'Enter a valid email';
    return e;
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(er => ({ ...er, [name]: '' }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setApiError('');
    try {
      const attachmentUrl = file ? `/uploads/${file.name}` : '';
      const res = await createComplaint({ ...form, attachmentUrl });
      setSuccess(res.data);
      setForm({ studentName:'', studentEmail:'', category:'', description:'', priority:'Medium' });
      setFile(null);
    } catch (err) {
      setApiError(err.response?.data?.message || 'Submission failed. Is the backend running?');
    } finally { setLoading(false); }
  };

  if (success) return (
    <div className="max-w-lg mx-auto">
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-10 text-center">
        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={32} className="text-green-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">Complaint Submitted!</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-1">Registered and under review within 48 hours.</p>
        <p className="text-xs text-slate-400 font-mono mb-2">ID: #{success.complaintId?.slice(0,8)}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          Priority: <span className="font-semibold">{success.priority}</span>
        </p>
        <button onClick={() => setSuccess(null)}
          className="bg-[#1a3a6c] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-[#15336b] transition-colors">
          Submit Another
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
        <div className="bg-[#1a3a6c] px-8 py-6">
          <h2 className="text-white font-bold text-xl flex items-center gap-2">
            <FileText size={20} /> File a Complaint
          </h2>
          <p className="text-blue-200 text-sm mt-1">All complaints are treated confidentially and reviewed within 48 hours.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {apiError && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 text-red-700 dark:text-red-400 text-sm flex gap-2 items-center">
              <AlertCircle size={16} className="flex-shrink-0" />{apiError}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Full Name *" icon={User} error={errors.studentName}>
              <input name="studentName" value={form.studentName} onChange={handleChange} placeholder="e.g. Arjun Mehta"
                className={`w-full border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-slate-100 ${errors.studentName ? 'border-red-400' : 'border-slate-300 dark:border-slate-600'}`} />
            </Field>
            <Field label="Email (optional)" icon={Mail} error={errors.studentEmail}>
              <input name="studentEmail" type="email" value={form.studentEmail} onChange={handleChange} placeholder="you@college.edu"
                className={`w-full border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-slate-100 ${errors.studentEmail ? 'border-red-400' : 'border-slate-300 dark:border-slate-600'}`} />
            </Field>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Category *" icon={Tag} error={errors.category}>
              <select name="category" value={form.category} onChange={handleChange}
                className={`w-full border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 dark:text-slate-100 ${errors.category ? 'border-red-400' : 'border-slate-300 dark:border-slate-600'}`}>
                <option value="">— Select category —</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>

            {/* Priority selector */}
            <Field label="Priority Level *" icon={Flame} error={errors.priority}>
              <div className="flex gap-2">
                {PRIORITIES.map(p => (
                  <button type="button" key={p}
                    onClick={() => setForm(f => ({ ...f, priority: p }))}
                    className={`flex-1 text-xs font-semibold py-2.5 rounded-lg border-2 transition-all ${form.priority === p ? PRIORITY_STYLE[p] + ' ring-2 ring-offset-1 ring-current' : 'border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-slate-400'}`}>
                    {p}
                  </button>
                ))}
              </div>
            </Field>
          </div>

          <Field label="Description *" icon={FileText} error={errors.description}>
            <textarea name="description" value={form.description} onChange={handleChange} rows={5}
              placeholder="Describe your complaint in detail (minimum 20 characters)…"
              className={`w-full border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none dark:bg-slate-700 dark:text-slate-100 ${errors.description ? 'border-red-400' : 'border-slate-300 dark:border-slate-600'}`} />
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{form.description.length} characters</p>
          </Field>

          {/* File Attachment */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Paperclip size={14} className="text-blue-500" />Attachment (optional)
            </label>
            <div className={`border-2 border-dashed rounded-lg p-4 transition-colors ${file ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-300 dark:border-slate-600 hover:border-blue-300'}`}>
              {file ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-400">
                    <Paperclip size={14} />
                    <span className="font-medium truncate max-w-xs">{file.name}</span>
                    <span className="text-slate-400 text-xs">({(file.size/1024).toFixed(1)} KB)</span>
                  </div>
                  <button type="button" onClick={() => setFile(null)} className="text-slate-400 hover:text-red-500">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center gap-2 cursor-pointer">
                  <Paperclip size={20} className="text-slate-400" />
                  <span className="text-sm text-slate-500 dark:text-slate-400">Click to attach a file</span>
                  <span className="text-xs text-slate-400">Images, PDF (max 10 MB)</span>
                  <input type="file" accept="image/*,.pdf" onChange={e => setFile(e.target.files[0] || null)} className="hidden" />
                </label>
              )}
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-[#1a3a6c] hover:bg-[#15336b] disabled:opacity-60 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98]">
            {loading
              ? <><span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />Submitting…</>
              : <><Send size={16} />Submit Complaint</>}
          </button>
        </form>
      </div>
    </div>
  );
}
