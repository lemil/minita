
export interface LogEntry {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Session {
  id: string;
  startTime: number;
  endTime?: number;
  logs: LogEntry[];
}

const STORAGE_KEY = 'gemini_live_logs';

export const LogStore = {
  getSessions: (): Session[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to load logs', e);
      return [];
    }
  },

  addSession: (session: Session) => {
    const sessions = LogStore.getSessions();
    sessions.unshift(session); // Add to beginning
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  },

  clearLogs: () => {
    localStorage.removeItem(STORAGE_KEY);
  }
};
