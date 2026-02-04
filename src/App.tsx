import { useState, useEffect, useCallback } from 'react';
import { Auth } from './components/Auth';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { History } from './components/History';
import { ToastContainer, ToastData } from './components/ui/Toast';
import { User, Report, DataRow } from './types';
import { 
  getCurrentUser, 
  logout as logoutUser, 
  getUserReports, 
  saveReport, 
  deleteReport, 
  clearUserReports 
} from './lib/storage';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<'dashboard' | 'history'>('dashboard');
  const [reports, setReports] = useState<Report[]>([]);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  // Check for existing session
  useEffect(() => {
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setReports(getUserReports(currentUser.username));
    }
    setLoading(false);
  }, []);

  // Toast management
  const addToast = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    const id = crypto.randomUUID();
    setToasts(prev => [...prev, { id, type, message }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Auth handlers
  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setReports(getUserReports(loggedInUser.username));
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setReports([]);
    setActiveSection('dashboard');
    addToast('info', 'You have been logged out');
  };

  // Report handlers
  const handleSaveReport = (
    data: DataRow[], 
    fileName: string, 
    gstRate: number, 
    totals: { totalAmount: number; totalGST: number; grandTotal: number }
  ) => {
    if (!user) return;

    const newReport = saveReport({
      username: user.username,
      date: new Date().toISOString(),
      totalAmount: totals.totalAmount,
      totalGST: totals.totalGST,
      grandTotal: totals.grandTotal,
      gstRate,
      data,
      fileName
    });

    setReports(prev => [newReport, ...prev]);
  };

  const handleDeleteReport = (id: string) => {
    deleteReport(id);
    setReports(prev => prev.filter(r => r.id !== id));
  };

  const handleClearHistory = () => {
    if (!user) return;
    clearUserReports(user.username);
    setReports([]);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    return (
      <>
        <Auth onLogin={handleLogin} onToast={addToast} />
        <ToastContainer toasts={toasts} onClose={removeToast} />
      </>
    );
  }

  // Authenticated
  return (
    <div className="min-h-screen bg-slate-900 flex">
      <Sidebar
        username={user.username}
        onLogout={handleLogout}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />
      
      <main className="flex-1 p-4 lg:p-8 overflow-auto">
        <div className="max-w-7xl mx-auto lg:ml-0">
          {activeSection === 'dashboard' ? (
            <Dashboard
              username={user.username}
              onSaveReport={handleSaveReport}
              onToast={addToast}
            />
          ) : (
            <History
              reports={reports}
              onDeleteReport={handleDeleteReport}
              onClearHistory={handleClearHistory}
              onToast={addToast}
            />
          )}
        </div>
      </main>

      <ToastContainer toasts={toasts} onClose={removeToast} />
    </div>
  );
}
