import { createContext, useContext, type ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Client, Project, Task, TimeEntry, Settings, ActiveTimer } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface AppContextType {
  clients: Client[];
  addClient: (name: string, color: string) => void;
  updateClient: (id: string, client: Partial<Client>) => void;
  deleteClient: (id: string) => void;

  projects: Project[];
  addProject: (clientId: string, name: string, color: string) => void;
  updateProject: (id: string, project: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  tasks: Task[];
  addTask: (name: string) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  timeEntries: TimeEntry[];
  addTimeEntry: (entry: Omit<TimeEntry, 'id'>) => void;
  updateTimeEntry: (id: string, updatedEntry: Partial<TimeEntry>) => void;
  deleteTimeEntry: (id: string) => void;

  settings: Settings;
  updateSettings: (settings: Partial<Settings>) => void;

  activeTimer: ActiveTimer;
  startTimer: (projectId: string | null, clientId: string | null, description: string) => void;
  stopTimer: () => void;
  updateTimerDescription: (description: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [clients, setClients] = useLocalStorage<Client[]>('stiffy_clients', []);
  const [projects, setProjects] = useLocalStorage<Project[]>('stiffy_projects', []);
  const [tasks, setTasks] = useLocalStorage<Task[]>('stiffy_tasks', []);
  const [timeEntries, setTimeEntries] = useLocalStorage<TimeEntry[]>('stiffy_entries', []);
  
  const [settings, setSettings] = useLocalStorage<Settings>('stiffy_settings', {
    ratePerHour: 50,
    currency: '$',
    profileName: 'Freelancer',
    profileRole: 'Admin'
  });

  const [activeTimer, setActiveTimer] = useLocalStorage<ActiveTimer>('stiffy_timer', {
    isRunning: false,
    startTime: null,
    projectId: null,
    clientId: null,
    description: ''
  });

  // Client Actions
  const addClient = (name: string, color: string) => {
    setClients([...clients, { id: uuidv4(), name, color }]);
  };
  const updateClient = (id: string, updatedClient: Partial<Client>) => {
    setClients(clients.map(c => c.id === id ? { ...c, ...updatedClient } : c));
  };
  const deleteClient = (id: string) => {
    setClients(clients.filter(c => c.id !== id));
    // Optionally clean up dependent projects/entries if desired
  };

  // Project Actions
  const addProject = (clientId: string, name: string, color: string) => {
    setProjects([...projects, { id: uuidv4(), clientId, name, color }]);
  };
  const updateProject = (id: string, updatedProject: Partial<Project>) => {
    setProjects(projects.map(p => p.id === id ? { ...p, ...updatedProject } : p));
  };
  const deleteProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id));
  };

  // Task Actions
  const addTask = (name: string) => {
    setTasks([...tasks, { id: uuidv4(), name }]);
  };
  const updateTask = (id: string, updatedTask: Partial<Task>) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, ...updatedTask } : t));
  };
  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  // Time Entry Actions
  const addTimeEntry = (entry: Omit<TimeEntry, 'id'>) => {
    setTimeEntries([{ ...entry, id: uuidv4() }, ...timeEntries]);
  };
  const updateTimeEntry = (id: string, updatedEntry: Partial<TimeEntry>) => {
    setTimeEntries(timeEntries.map(e => e.id === id ? { ...e, ...updatedEntry } : e));
  };
  const deleteTimeEntry = (id: string) => {
    setTimeEntries(timeEntries.filter(e => e.id !== id));
  };

  // Settings Actions
  const updateSettings = (updated: Partial<Settings>) => {
    setSettings({ ...settings, ...updated });
  };

  // Timer Actions
  const startTimer = (projectId: string | null, clientId: string | null, description: string) => {
    if (activeTimer.isRunning) stopTimer();
    
    setActiveTimer({
      isRunning: true,
      startTime: Date.now(),
      projectId,
      clientId,
      description
    });
  };

  const stopTimer = () => {
    if (!activeTimer.isRunning || !activeTimer.startTime) return;
    
    const endTime = Date.now();
    const durationMs = endTime - activeTimer.startTime;
    
    // Calculate earned based on current rate
    const hours = durationMs / (1000 * 60 * 60);
    const earned = hours * settings.ratePerHour;

    addTimeEntry({
      projectId: activeTimer.projectId,
      clientId: activeTimer.clientId,
      description: activeTimer.description,
      startTime: activeTimer.startTime,
      endTime,
      durationMs,
      earned,
      rateApplied: settings.ratePerHour
    });

    setActiveTimer({
      isRunning: false,
      startTime: null,
      projectId: null,
      clientId: null,
      description: ''
    });
  };
  
  const updateTimerDescription = (description: string) => {
    setActiveTimer({ ...activeTimer, description });
  };

  return (
    <AppContext.Provider value={{
      clients, addClient, updateClient, deleteClient,
      projects, addProject, updateProject, deleteProject,
      tasks, addTask, updateTask, deleteTask,
      timeEntries, addTimeEntry, updateTimeEntry, deleteTimeEntry,
      settings, updateSettings,
      activeTimer, startTimer, stopTimer, updateTimerDescription
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
