import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Play, Square } from 'lucide-react';

export default function Tracker() {
  const { 
    activeTimer, 
    startTimer, 
    stopTimer, 
    updateTimerDescription, 
    clients, 
    projects,
    tasks
  } = useAppContext();

  const [description, setDescription] = useState(activeTimer.description);
  const [selectedClientId, setSelectedClientId] = useState<string>(activeTimer.clientId || '');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(activeTimer.projectId || '');
  const [elapsed, setElapsed] = useState<number>(0);

  // Sync state with activeTimer context
  useEffect(() => {
    setDescription(activeTimer.description);
    setSelectedClientId(activeTimer.clientId || '');
    setSelectedProjectId(activeTimer.projectId || '');
  }, [activeTimer]);

  // Update timer display
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (activeTimer.isRunning && activeTimer.startTime) {
      interval = setInterval(() => {
        setElapsed(Date.now() - activeTimer.startTime!);
      }, 1000);
    } else {
      setElapsed(0);
    }
    return () => clearInterval(interval);
  }, [activeTimer.isRunning, activeTimer.startTime]);

  const handleToggleTimer = () => {
    if (activeTimer.isRunning) {
      stopTimer();
      setDescription('');
      setSelectedClientId('');
      setSelectedProjectId('');
    } else {
      startTimer(
        selectedProjectId || null,
        selectedClientId || null,
        description
      );
    }
  };


  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Filter projects by selected client
  const availableProjects = selectedClientId 
    ? projects.filter(p => p.clientId === selectedClientId)
    : projects;

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title">
          <h1>Time Tracker</h1>
          <p>Log your working hours and task details.</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px' }}>
        
        {/* Tracker Input Bar */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 100%' }}>
            <select 
              className="input-field" 
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (activeTimer.isRunning) {
                  updateTimerDescription(e.target.value);
                }
              }}
              style={{ fontSize: '1.25rem', padding: '1rem 1.5rem', cursor: 'pointer' }}
            >
              <option value="" disabled>Select a task...</option>
              {tasks.length === 0 && <option value="" disabled>(No tasks registered. Add in Settings)</option>}
              {tasks.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flex: '1 1 auto' }}>
            {/* Client Select */}
            <div className="input-group" style={{ margin: 0, flex: 1 }}>
              <select 
                className="input-field"
                value={selectedClientId}
                onChange={(e) => {
                  setSelectedClientId(e.target.value);
                  setSelectedProjectId(''); // reset project on client change
                }}
                disabled={activeTimer.isRunning}
              >
                <option value="">No Client</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            {/* Project Select */}
            <div className="input-group" style={{ margin: 0, flex: 1 }}>
              <select 
                className="input-field"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                disabled={activeTimer.isRunning || !selectedClientId}
              >
                <option value="">No Project</option>
                {availableProjects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flex: '0 0 auto' }}>
            <div style={{ fontSize: '2rem', fontWeight: 600, fontFamily: 'monospace', width: '150px', textAlign: 'right' }}>
              {formatTime(elapsed)}
            </div>
            
            <button 
              className={activeTimer.isRunning ? 'btn btn-danger' : 'btn btn-primary'}
              onClick={handleToggleTimer}
              style={{ width: '120px', justifyContent: 'center' }}
            >
              {activeTimer.isRunning ? (
                <><Square size={20} fill="currentColor" /> Stop</>
              ) : (
                <><Play size={20} fill="currentColor" /> Start</>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Additional layout for Tracker specific info... could add live rate here */}
      {activeTimer.isRunning && (
        <div className="glass" style={{
          marginTop: '2rem', padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem',
          maxWidth: '800px', animation: 'pulse 2s infinite ease-in-out'
        }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--danger)' }} />
          <span style={{ fontWeight: 500 }}>Timer is actively running...</span>
        </div>
      )}
      
      <style>{`
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
          100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
      `}</style>
    </div>
  );
}
