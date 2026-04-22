import React from 'react';
import { GraduationCap, Bell, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'submit',    label: 'Submit Complaint' },
  { id: 'admin',     label: 'Admin Panel' },
];

export default function Navbar({ activeTab, setActiveTab }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <nav className="bg-[#1a3a6c] shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-lg">
              <GraduationCap className="text-white" size={22} />
            </div>
            <div>
              <span className="text-white font-bold text-lg leading-none block">CCMS</span>
              <span className="text-blue-200 text-xs leading-none">Complaint Management System</span>
            </div>
          </div>

          {/* Desktop Tabs */}
          <div className="hidden md:flex items-center gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-white text-[#1a3a6c] shadow'
                    : 'text-blue-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Right icons */}
          <div className="flex items-center gap-2">
            {/* Dark / Light toggle */}
            <button
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="text-blue-200 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button className="relative text-blue-200 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-400 rounded-full" />
            </button>

            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white text-xs font-bold">
              AD
            </div>
          </div>
        </div>

        {/* Mobile Tabs */}
        <div className="md:hidden flex gap-1 pb-3 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                activeTab === tab.id ? 'bg-white text-[#1a3a6c]' : 'text-blue-200 hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
