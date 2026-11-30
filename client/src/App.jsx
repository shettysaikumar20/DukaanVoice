import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { useStore } from './context/StoreContext';

// 5 Focused English Pages
import DashboardPage from './pages/DashboardPage';
import VoicePage from './pages/VoicePage';
import VoiceListPage from './pages/VoiceListPage';
import RecordsPage from './pages/RecordsPage';
import StorePage from './pages/StorePage';

export default function App() {
  const { toast } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-cream-100 text-dukaan-slate font-sans">
      
      {/* Top Navbar */}
      <Navbar />

      {/* Main Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        
        {/* Navigation Sidebar */}
        <Sidebar />

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 pb-24 md:pb-8">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/voice" element={<VoicePage />} />
            <Route path="/list" element={<VoiceListPage />} />
            <Route path="/records" element={<RecordsPage />} />
            <Route path="/store" element={<StorePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

      </div>

      {/* Global Toast */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
          <div className={`px-4 py-3 rounded-2xl shadow-xl border text-sm font-bold flex items-center gap-2 ${
            toast.type === 'error'
              ? 'bg-red-600 text-white border-red-700'
              : 'bg-dukaan-green text-white border-dukaan-green-dark'
          }`}>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

    </div>
  );
}
