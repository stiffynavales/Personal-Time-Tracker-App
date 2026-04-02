import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { User, DollarSign, Briefcase, Plus, Trash2, ListTodo } from 'lucide-react';

export default function SettingsPage() {
  const { settings, updateSettings, clients, addClient, deleteClient, projects, addProject, deleteProject, tasks, addTask, deleteTask } = useAppContext();

  const [newClientName, setNewClientName] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const [selectedClientIdForProject, setSelectedClientIdForProject] = useState('');
  const [newTaskName, setNewTaskName] = useState('');

  const handleSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    updateSettings({ [name]: name === 'ratePerHour' ? Number(value) : value });
  };

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (newClientName.trim()) {
      addClient(newClientName.trim(), '#8b5cf6'); // default color
      setNewClientName('');
    }
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProjectName.trim() && selectedClientIdForProject) {
      addProject(selectedClientIdForProject, newProjectName.trim(), '#3b82f6');
      setNewProjectName('');
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskName.trim()) {
      addTask(newTaskName.trim());
      setNewTaskName('');
    }
  };

  return (
    <div className="page-container" style={{ paddingBottom: '5rem' }}>
      <div className="page-header">
        <div className="page-title">
          <h1>Settings</h1>
          <p>Configure your preferences, clients, and projects.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
        
        {/* Profile Settings */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <User size={20} className="text-accent" style={{ color: 'var(--accent-primary)' }} />
            Profile Configuration
          </h3>
          
          <div className="input-group">
            <label>Name</label>
            <input 
              type="text" 
              name="profileName"
              className="input-field" 
              value={settings.profileName}
              onChange={handleSettingsChange}
            />
          </div>
          
          <div className="input-group">
            <label>Role</label>
            <input 
              type="text" 
              name="profileRole"
              className="input-field" 
              value={settings.profileRole}
              onChange={handleSettingsChange}
            />
          </div>

          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', marginTop: '2.5rem' }}>
            <DollarSign size={20} className="text-accent" style={{ color: 'var(--success)' }} />
            Financial Settings
          </h3>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="input-group" style={{ flex: 1 }}>
              <label>Default Currency</label>
              <input 
                type="text" 
                name="currency"
                className="input-field" 
                value={settings.currency}
                onChange={handleSettingsChange}
              />
            </div>
            
            <div className="input-group" style={{ flex: 2 }}>
              <label>Default Rate Per Hour</label>
              <input 
                type="number" 
                name="ratePerHour"
                className="input-field" 
                value={settings.ratePerHour}
                onChange={handleSettingsChange}
              />
            </div>
          </div>
        </div>

        {/* Clients & Projects Management */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Clients */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <Briefcase size={20} className="text-accent" style={{ color: 'var(--accent-secondary)' }} />
              Manage Clients
            </h3>
            
            <form onSubmit={handleAddClient} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="New Client Name" 
                value={newClientName}
                onChange={(e) => setNewClientName(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={!newClientName.trim()}>
                <Plus size={20} /> Add
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
              {clients.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No clients added yet.</p>}
              {clients.map(client => (
                <div key={client.id} className="glass" style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{client.name}</span>
                  <button onClick={() => deleteClient(client.id)} style={{ color: 'var(--danger)', opacity: 0.7 }} title="Delete Client">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Projects */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <Briefcase size={20} className="text-accent" style={{ color: 'var(--warning)' }} />
              Manage Projects
            </h3>
            
            <form onSubmit={handleAddProject} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexDirection: 'column' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <select 
                  className="input-field" 
                  value={selectedClientIdForProject}
                  onChange={(e) => setSelectedClientIdForProject(e.target.value)}
                  style={{ flex: 1 }}
                >
                  <option value="">Select Client...</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="New Project Name" 
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  style={{ flex: 2 }}
                />
                <button type="submit" className="btn btn-primary" disabled={!newProjectName.trim() || !selectedClientIdForProject}>
                  <Plus size={20} /> Add
                </button>
              </div>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
              {projects.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No projects added yet.</p>}
              {projects.map(project => {
                const client = clients.find(c => c.id === project.clientId);
                return (
                  <div key={project.id} className="glass" style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: 500 }}>{project.name}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>({client?.name || 'Unknown'})</span>
                    </div>
                    <button onClick={() => deleteProject(project.id)} style={{ color: 'var(--danger)', opacity: 0.7 }} title="Delete Project">
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tasks */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <ListTodo size={20} className="text-accent" style={{ color: 'var(--success)' }} />
              Manage Tasks
            </h3>
            
            <form onSubmit={handleAddTask} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="New Task Name" 
                value={newTaskName}
                onChange={(e) => setNewTaskName(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={!newTaskName.trim()}>
                <Plus size={20} /> Add
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
              {tasks.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No tasks added yet.</p>}
              {tasks.map(task => (
                <div key={task.id} className="glass" style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{task.name}</span>
                  <button onClick={() => deleteTask(task.id)} style={{ color: 'var(--danger)', opacity: 0.7 }} title="Delete Task">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
