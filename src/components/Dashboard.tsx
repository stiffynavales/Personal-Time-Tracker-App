import { useAppContext } from '../context/AppContext';
import { format } from 'date-fns';
import { DollarSign, Clock, LayoutDashboard as DashboardIcon } from 'lucide-react';

export default function Dashboard() {
  const { timeEntries, settings, clients, projects } = useAppContext();

  const totalEarnings = timeEntries.reduce((total, entry) => total + entry.earned, 0);
  const totalDurationMs = timeEntries.reduce((total, entry) => total + entry.durationMs, 0);
  
  const totalHours = totalDurationMs / (1000 * 60 * 60);

  // Formatting currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount).replace('$', settings.currency);
  };

  const getClientName = (clientId: string | null) => {
    if (!clientId) return 'No Client';
    return clients.find(c => c.id === clientId)?.name || 'Unknown Client';
  };

  const getProjectName = (projectId: string | null) => {
    if (!projectId) return 'No Project';
    return projects.find(p => p.id === projectId)?.name || 'Unknown Project';
  };

  const recentEntries = timeEntries.slice(0, 5);

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title">
          <h1>Dashboard</h1>
          <p>Overview of your tracked time and earnings.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="glass p-6" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
            <DollarSign size={20} className="text-accent" style={{ color: 'var(--success)' }} />
            <span style={{ fontWeight: 500 }}>Total Earnings</span>
          </div>
          <h2 style={{ fontSize: '2.5rem' }}>{formatCurrency(totalEarnings)}</h2>
        </div>

        <div className="glass p-6" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
            <Clock size={20} className="text-accent" style={{ color: 'var(--accent-primary)' }} />
            <span style={{ fontWeight: 500 }}>Total Time Tracked</span>
          </div>
          <h2 style={{ fontSize: '2.5rem' }}>{totalHours.toFixed(1)}h</h2>
        </div>
        
        <div className="glass p-6" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
            <DashboardIcon size={20} className="text-accent" style={{ color: 'var(--warning)' }} />
            <span style={{ fontWeight: 500 }}>Total Projects</span>
          </div>
          <h2 style={{ fontSize: '2.5rem' }}>{projects.length}</h2>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h3 style={{ marginBottom: '1.5rem' }}>Recent Time Entries</h3>
        
        {recentEntries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
            <Clock size={48} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
            <p>No time entries yet. Go to the Tracker to start logging your time.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentEntries.map(entry => (
              <div key={entry.id} className="glass" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{entry.description || 'Untitled Task'}</h4>
                  <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    <span>{getClientName(entry.clientId)}</span>
                    <span>&bull;</span>
                    <span>{getProjectName(entry.projectId)}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600, fontSize: '1.1rem', color: 'var(--success)' }}>
                    +{formatCurrency(entry.earned)}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    {format(new Date(entry.endTime), 'MMM d, yyyy')} &bull; {(entry.durationMs / (1000 * 60 * 60)).toFixed(2)}h
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
