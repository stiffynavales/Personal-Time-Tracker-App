export interface Client {
  id: string;
  name: string;
  color: string;
}

export interface Project {
  id: string;
  clientId: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  name: string;
}

export interface TimeEntry {
  id: string;
  projectId: string | null;
  clientId: string | null;
  description: string;
  startTime: number; // timestamp
  endTime: number; // timestamp
  durationMs: number;
  earned: number; // cached based on current rate at time of saving, or dynamic. Better to calculate dynamic or capture current rate. Let's capture rate applied.
  rateApplied: number;
}

export interface Settings {
  ratePerHour: number;
  currency: string;
  profileName: string;
  profileRole: string;
}

export interface ActiveTimer {
  isRunning: boolean;
  startTime: number | null;
  projectId: string | null;
  clientId: string | null;
  description: string;
}
