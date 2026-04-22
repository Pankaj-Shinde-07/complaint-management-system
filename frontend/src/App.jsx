import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import SubmitComplaint from './pages/SubmitComplaint';
import AdminPanel from './pages/AdminPanel';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'submit':    return <SubmitComplaint />;
      case 'admin':     return <AdminPanel />;
      default:          return <Dashboard />;
    }
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-900 transition-colors duration-200">
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page breadcrumb + H1 (SEO) */}
          <div className="mb-6">
            <p className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest font-medium mb-1">
              {activeTab === 'dashboard' && 'Overview'}
              {activeTab === 'submit'    && 'Student Portal'}
              {activeTab === 'admin'     && 'Administration'}
            </p>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'submit'    && 'Submit a Complaint'}
              {activeTab === 'admin'     && 'Complaint Management'}
            </h1>
          </div>

          {renderPage()}
        </main>

        <footer className="mt-16 border-t border-slate-200 dark:border-slate-700 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
          College Complaint Management System &copy; {new Date().getFullYear()} &mdash; All rights reserved.
        </footer>
      </div>
    </ThemeProvider>
  );
}
