import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { AnalyzePage } from './pages/AnalyzePage';
import { KeysPage } from './pages/KeysPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { AboutPage } from './pages/AboutPage';
import { ToastProvider } from './components/Toast';

function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'hidden' }}>{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/dashboard"
            element={<AppShell><DashboardPage /></AppShell>}
          />
          <Route
            path="/analyze"
            element={<AppShell><AnalyzePage /></AppShell>}
          />
          <Route
            path="/keys"
            element={<AppShell><KeysPage /></AppShell>}
          />
          <Route
            path="/history"
            element={<AppShell><HistoryPage /></AppShell>}
          />
          <Route
            path="/settings"
            element={<AppShell><SettingsPage /></AppShell>}
          />
          <Route
            path="/about"
            element={<AppShell><AboutPage /></AppShell>}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
