import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { LayoutDashboard, Clock, Settings, FileText, UserCircle, History as HistoryIcon } from 'lucide-react';
import { useAppContext } from './context/AppContext';
import Dashboard from './components/Dashboard';
import Tracker from './components/Tracker';
import Invoices from './components/Invoices';
import SettingsPage from './components/SettingsPage';
import History from './components/History';
import './App.css';

const Sidebar = () => {
  const navItems = [
    { id: 'dashboard', path: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { id: 'tracker', path: '/tracker', icon: <Clock size={20} />, label: 'Time Tracker' },
    { id: 'history', path: '/history', icon: <HistoryIcon size={20} />, label: 'Time Logs' },
    { id: 'invoices', path: '/invoices', icon: <FileText size={20} />, label: 'Invoices' },
    { id: 'settings', path: '/settings', icon: <Settings size={20} />, label: 'Settings' }
  ];

  const { settings } = useAppContext();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Clock size={24} />
        </div>
        <div className="brand-text">
          <h1>Stiffy</h1>
          <span>Timetracker</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="user-avatar">
            <UserCircle size={24} />
          </div>
          <div className="user-info">
            <h4>{settings.profileName}</h4>
            <p>{settings.profileRole}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

function App() {
  return (
    <Router>
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <div className="bg-glow-1" />
          <div className="bg-glow-2" />
          
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tracker" element={<Tracker />} />
            <Route path="/history" element={<History />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
