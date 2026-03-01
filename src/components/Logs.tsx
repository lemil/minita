
import React, { useState, useEffect } from 'react';
import { LogStore, Session } from '../lib/store';
import { Clock, MessageSquare, Trash2, ChevronRight, User, Bot } from 'lucide-react';
import { useLanguage } from '../lib/i18n';

export default function Logs() {
  const { t } = useLanguage();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = () => {
    setSessions(LogStore.getSessions());
  };

  const clearLogs = () => {
    if (confirm(t.logs.clearConfirm)) {
      LogStore.clearLogs();
      loadSessions();
      setSelectedSession(null);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const formatDuration = (start: number, end?: number) => {
    if (!end) return t.logs.unknownDuration;
    const seconds = Math.round((end - start) / 1000);
    if (seconds < 60) return `${seconds}s`;
    return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  };

  if (selectedSession) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center mb-4">
          <button 
            onClick={() => setSelectedSession(null)}
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium flex items-center"
          >
            <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
            {t.logs.back}
          </button>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-4">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">{t.logs.sessionDetails}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {formatDate(selectedSession.startTime)}
              </p>
            </div>
            <span className="text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full">
              {formatDuration(selectedSession.startTime, selectedSession.endTime)}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {selectedSession.logs.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              {t.logs.noTranscription}
            </div>
          ) : (
            selectedSession.logs.map((log) => (
              <div 
                key={log.id} 
                className={`flex ${log.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] rounded-2xl p-4 ${
                  log.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-br-none' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-bl-none'
                }`}>
                  <div className="flex items-center space-x-2 mb-1 opacity-80 text-xs">
                    {log.role === 'user' ? (
                      <>
                        <span>{t.logs.you}</span>
                        <User className="w-3 h-3" />
                      </>
                    ) : (
                      <>
                        <Bot className="w-3 h-3" />
                        <span>{t.logs.gemini}</span>
                      </>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed">{log.text}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t.logs.title}</h2>
        {sessions.length > 0 && (
          <button 
            onClick={clearLogs}
            className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            title={t.logs.clearAll}
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>

      {sessions.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
          <MessageSquare className="w-12 h-12 mb-4 opacity-20" />
          <p>{t.logs.noLogs}</p>
          <p className="text-sm mt-2">{t.logs.startPrompt}</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
          {sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => setSelectedSession(session)}
              className="w-full text-left bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 transition-all group"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center space-x-2 text-gray-900 dark:text-white font-medium">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span>{formatDate(session.startTime)}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
              </div>
              <div className="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
                <span>{session.logs.length} {t.logs.turns}</span>
                <span>{formatDuration(session.startTime, session.endTime)}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
