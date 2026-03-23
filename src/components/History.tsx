import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { format } from 'date-fns';
import { Trash2, History as HistoryIcon, Edit2, Check, X } from 'lucide-react';

export default function History() {
  const { timeEntries, deleteTimeEntry, updateTimeEntry, clients, projects, settings } = useAppContext();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDescription, setEditDescription] = useState('');
  const [editClientId, setEditClientId] = useState('');
  const [editProjectId, setEditProjectId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredEntries = timeEntries.filter(entry => {
    let isValid = true;
    if (startDate) {
      const [year, month, day] = startDate.split('-').map(Number);
      const localStart = new Date(year, month - 1, day, 0, 0, 0, 0);
      if (entry.startTime < localStart.getTime()) isValid = false;
    }
    if (endDate) {
      const [year, month, day] = endDate.split('-').map(Number);
      const localEnd = new Date(year, month - 1, day, 23, 59, 59, 999);
      if (entry.startTime > localEnd.getTime()) isValid = false;
    }
    return isValid;
  });

  const getClientName = (clientId: string | null) => {
    if (!clientId) return 'No Client';
    return clients.find(c => c.id === clientId)?.name || 'Unknown Client';
  };

  const getProjectName = (projectId: string | null) => {
    if (!projectId) return 'No Project';
    return projects.find(p => p.id === projectId)?.name || 'Unknown Project';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount).replace('$', settings.currency);
  };

  const startEditing = (entry: any) => {
    setEditingId(entry.id);
    setEditDescription(entry.description || '');
    setEditClientId(entry.clientId || '');
    setEditProjectId(entry.projectId || '');
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const saveEditing = (id: string) => {
    updateTimeEntry(id, {
      description: editDescription,
      clientId: editClientId,
      projectId: editProjectId
    });
    setEditingId(null);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title">
          <h1>Time Logs</h1>
          <p>Review and manage all your tracked time entries.</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
            <HistoryIcon size={20} className="text-accent" style={{ color: 'var(--accent-primary)' }} />
            All Time Entries
          </h3>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>From:</label>
              <input 
                type="date" 
                className="input-field" 
                value={startDate} 
                onChange={e => setStartDate(e.target.value)}
                style={{ padding: '0.5rem', fontSize: '0.875rem' }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>To:</label>
              <input 
                type="date" 
                className="input-field" 
                value={endDate} 
                onChange={e => setEndDate(e.target.value)}
                style={{ padding: '0.5rem', fontSize: '0.875rem' }}
              />
            </div>
            {(startDate || endDate) && (
              <button 
                onClick={() => { setStartDate(''); setEndDate(''); }}
                style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {timeEntries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
            <HistoryIcon size={48} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
            <p>You have no tracked time yet. Entries will appear here once you log time in the Tracker.</p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
            <HistoryIcon size={48} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
            <p>No time entries found for the selected date range.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--bg-glass-border)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '1rem' }}>Task Description</th>
                  <th style={{ padding: '1rem' }}>Client & Project</th>
                  <th style={{ padding: '1rem' }}>Date</th>
                  <th style={{ padding: '1rem' }}>Duration</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>Earned</th>
                  <th style={{ padding: '1rem', width: '100px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map(entry => {
                  const isEditing = editingId === entry.id;
                  
                  // Filter projects for the edit select dropdown based on selected client
                  const availableProjects = editClientId 
                    ? projects.filter(p => p.clientId === editClientId)
                    : projects;

                  return (
                    <tr key={entry.id} style={{ borderBottom: '1px solid var(--bg-glass-border)', transition: 'background-color 0.2s ease', background: isEditing ? 'rgba(99, 102, 241, 0.05)' : 'transparent' }} className="hover:bg-glass-hover">
                      
                      {/* Description column */}
                      <td style={{ padding: '1rem', fontWeight: 500, minWidth: '200px' }}>
                        {isEditing ? (
                          <input 
                            type="text" 
                            className="input-field" 
                            value={editDescription} 
                            onChange={e => setEditDescription(e.target.value)}
                            placeholder="Task description"
                            autoFocus
                            style={{ padding: '0.5rem' }}
                          />
                        ) : (
                          entry.description || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Untitled Task</span>
                        )}
                      </td>
                      
                      {/* Client & Project column */}
                      <td style={{ padding: '1rem', minWidth: '250px' }}>
                        {isEditing ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <select 
                              className="input-field"
                              value={editClientId}
                              onChange={(e) => {
                                setEditClientId(e.target.value);
                                setEditProjectId(''); // Reset project on client change
                              }}
                              style={{ padding: '0.5rem', fontSize: '0.875rem' }}
                            >
                              <option value="">No Client</option>
                              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            
                            <select 
                              className="input-field"
                              value={editProjectId}
                              onChange={(e) => setEditProjectId(e.target.value)}
                              disabled={!editClientId}
                              style={{ padding: '0.5rem', fontSize: '0.875rem' }}
                            >
                              <option value="">No Project</option>
                              {availableProjects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                          </div>
                        ) : (
                          <>
                            <div style={{ fontSize: '0.875rem' }}>{getClientName(entry.clientId)}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{getProjectName(entry.projectId)}</div>
                          </>
                        )}
                      </td>

                      {/* Read-only columns */}
                      <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                        {format(new Date(entry.startTime), 'MMM d, yyyy')}
                      </td>
                      <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                        {(entry.durationMs / (1000 * 60 * 60)).toFixed(2)}h
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 600, color: 'var(--success)' }}>
                        {formatCurrency(entry.earned)}
                      </td>
                      
                      {/* Actions column */}
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          {isEditing ? (
                            <>
                              <button 
                                onClick={() => saveEditing(entry.id)} 
                                style={{ color: 'var(--success)', padding: '0.5rem', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.1)' }}
                                title="Save changes"
                              >
                                <Check size={18} />
                              </button>
                              <button 
                                onClick={cancelEditing} 
                                style={{ color: 'var(--text-secondary)', padding: '0.5rem', borderRadius: '4px', background: 'var(--bg-glass)' }}
                                title="Cancel"
                              >
                                <X size={18} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                onClick={() => startEditing(entry)} 
                                style={{ color: 'var(--accent-primary)', opacity: 0.8, padding: '0.5rem', borderRadius: '4px' }}
                                title="Edit Entry"
                                onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)')}
                                onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
                              >
                                <Edit2 size={18} />
                              </button>
                              <button 
                                onClick={() => {
                                  if (window.confirm('Are you sure you want to delete this time entry?')) {
                                    deleteTimeEntry(entry.id);
                                  }
                                }} 
                                style={{ color: 'var(--danger)', opacity: 0.8, padding: '0.5rem', borderRadius: '4px' }}
                                title="Delete Entry"
                                onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)')}
                                onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
                              >
                                <Trash2 size={18} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
