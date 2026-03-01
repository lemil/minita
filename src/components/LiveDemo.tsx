
import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { Mic, MicOff, Radio, Volume2 } from 'lucide-react';
import { AudioRecorder } from '../lib/audio-recorder';
import { AudioPlayer } from '../lib/audio-player';
import { LogStore, LogEntry, Session } from '../lib/store';
import { motion } from 'motion/react';
import { useLanguage } from '../lib/i18n';

export default function LiveDemo() {
  const { t, language } = useLanguage();
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [status, setStatus] = useState(t.liveDemo.ready);
  const [volume, setVolume] = useState(0);
  
  const recorderRef = useRef<AudioRecorder | null>(null);
  const playerRef = useRef<AudioPlayer | null>(null);
  const sessionRef = useRef<any>(null);
  const currentSessionIdRef = useRef<string | null>(null);
  const currentLogsRef = useRef<LogEntry[]>([]);
  const startTimeRef = useRef<number>(0);
  const connectionIntentRef = useRef(false);
  
  useEffect(() => {
    playerRef.current = new AudioPlayer(24000);
    return () => {
      disconnect();
    };
  }, []);

  // Update status when language changes if not connected/connecting
  useEffect(() => {
    if (!isConnected && !isConnecting) {
      setStatus(t.liveDemo.ready);
    }
  }, [t]);

  const connect = async () => {
    if (isConnecting || isConnected) return;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      setStatus(t.liveDemo.apiKeyMissing);
      return;
    }

    try {
      connectionIntentRef.current = true;
      setIsConnecting(true);
      setStatus(t.liveDemo.requestingMic);
      
      // Check microphone access first
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(track => track.stop()); // Close it immediately, just checking permission
      } catch (e) {
        setStatus(t.liveDemo.micDenied);
        setIsConnecting(false);
        return;
      }

      setStatus(t.liveDemo.connectingGemini);
      await playerRef.current?.resume();
      const ai = new GoogleGenAI({ apiKey });
      
      // Start new session log
      currentSessionIdRef.current = Date.now().toString();
      startTimeRef.current = Date.now();
      currentLogsRef.current = [];

      // Set a timeout for connection
      const timeoutId = setTimeout(() => {
        if (connectionIntentRef.current && isConnecting) {
          console.error('Connection timed out');
          setStatus(t.liveDemo.timeout);
          disconnect();
        }
      }, 10000); // 10 second timeout

      // Resolve language for system instruction
      let selectedLanguage = language;
      if (selectedLanguage === 'system') {
        selectedLanguage = navigator.language.split('-')[0] as any;
      }
      
      const languageNames: Record<string, string> = {
        en: 'English',
        es: 'Spanish',
        fr: 'French',
        de: 'German',
        zh: 'Chinese',
        ja: 'Japanese'
      };
      
      const langName = languageNames[selectedLanguage] || 'English';
      const systemInstructionText = `You are a helpful, concise AI assistant. Keep responses short and conversational. Please converse in ${langName}.`;

      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        callbacks: {
          onopen: async () => {
            clearTimeout(timeoutId);
            if (!connectionIntentRef.current) {
              console.log('Connection opened but intent was to close. Closing session.');
              sessionPromise.then(s => s.close());
              return;
            }

            setStatus(t.liveDemo.connected);
            setIsConnected(true);
            setIsConnecting(false);
            
            try {
              // Start recording
              const recorder = new AudioRecorder((data) => {
                // Calculate volume for visualization
                const int16Data = new Int16Array(data);
                let sum = 0;
                for (let i = 0; i < int16Data.length; i += 10) {
                  sum += Math.abs(int16Data[i]);
                }
                const avg = sum / (int16Data.length / 10);
                setVolume(Math.min(100, avg / 100));

                // Send to Gemini
                const base64Data = arrayBufferToBase64(data);
                sessionPromise.then((session) => 
                  session.sendRealtimeInput({
                    media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
                  })
                );
              });
              
              recorderRef.current = recorder;
              await recorder.start();
              
              if (!connectionIntentRef.current) {
                 console.log('Recorder started but intent was to close. Stopping recorder.');
                 recorder.stop();
                 recorderRef.current = null;
                 return;
              }

              setIsRecording(true);
            } catch (err: any) {
              console.error('Error starting recorder:', err);
              setStatus(`Error: Microphone failed - ${err.message}`);
              disconnect();
            }
          },
          onmessage: async (message: LiveServerMessage) => {
            if (!connectionIntentRef.current) return;

            // Handle audio output
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              const pcmData = base64ToArrayBuffer(base64Audio);
              playerRef.current?.play(pcmData);
            }
            
            // Handle interruption
            if (message.serverContent?.interrupted) {
              playerRef.current?.stop();
            }

            // Handle Transcriptions
            const modelTurn = message.serverContent?.modelTurn;
            if (modelTurn?.parts) {
                for (const part of modelTurn.parts) {
                    if (part.text) {
                         addLog('model', part.text);
                    }
                }
            }
          },
          onclose: () => {
            clearTimeout(timeoutId);
            setStatus(t.liveDemo.disconnected);
            saveSession();
            setIsConnected(false);
            setIsConnecting(false);
            setIsRecording(false);
          },
          onerror: (err) => {
            clearTimeout(timeoutId);
            console.error('Live API Error:', err);
            setStatus(`Error: ${err.message}`);
            setIsConnecting(false);
            disconnect();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: {
            parts: [{ text: systemInstructionText }],
          },
          // Enable transcription by passing empty objects
          // @ts-ignore
          inputAudioTranscription: {}, 
          // @ts-ignore
          outputAudioTranscription: {},
        },
      });
      
      sessionRef.current = sessionPromise;
      
    } catch (error: any) {
      console.error('Connection failed:', error);
      setStatus(`Connection failed: ${error.message}`);
      setIsConnecting(false);
      setIsConnected(false);
    }
  };

  const addLog = (role: 'user' | 'model', text: string) => {
      if (!text.trim()) return;
      const lastLog = currentLogsRef.current[currentLogsRef.current.length - 1];
      if (lastLog && lastLog.role === role && lastLog.text === text) return;

      currentLogsRef.current.push({
          id: Date.now().toString() + Math.random(),
          role,
          text,
          timestamp: Date.now()
      });
  };

  const saveSession = () => {
      if (currentSessionIdRef.current && currentLogsRef.current.length > 0) {
          const session: Session = {
              id: currentSessionIdRef.current,
              startTime: startTimeRef.current,
              endTime: Date.now(),
              logs: currentLogsRef.current
          };
          LogStore.addSession(session);
      }
      currentSessionIdRef.current = null;
      currentLogsRef.current = [];
  };

  const disconnect = () => {
    connectionIntentRef.current = false;
    
    if (recorderRef.current) {
      recorderRef.current.stop();
      recorderRef.current = null;
    }
    if (playerRef.current) {
      playerRef.current.stop();
    }
    if (sessionRef.current) {
      sessionRef.current.then((session: any) => session.close());
      sessionRef.current = null;
    }
    
    setIsConnected(false);
    setIsConnecting(false);
    setIsRecording(false);
    setStatus(t.liveDemo.ready);
    setVolume(0);
  };

  const arrayBufferToBase64 = (buffer: ArrayBuffer) => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  const base64ToArrayBuffer = (base64: string) => {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full">
      <div className="relative">
        <motion.div
          animate={{
            scale: isRecording ? [1, 1.4, 1] : 1,
            opacity: isRecording ? 0.2 : 0,
          }}
          transition={{
            repeat: Infinity,
            duration: 2,
            ease: "easeInOut",
          }}
          className="absolute inset-0 bg-blue-500 rounded-full"
        />
        
        <button
          onClick={isConnected || isConnecting ? disconnect : connect}
          className={`relative w-48 h-48 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl z-10 ${
            isConnected || isConnecting
              ? 'bg-red-500 hover:bg-red-600' 
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {isConnected ? (
            <Mic className="w-20 h-20 text-white" />
          ) : isConnecting ? (
            <div className="w-20 h-20 flex items-center justify-center">
               <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <MicOff className="w-20 h-20 text-white/80" />
          )}
        </button>
      </div>

      <div className="mt-12 text-center space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
          {isConnected ? t.liveDemo.listening : isConnecting ? t.liveDemo.connecting : t.liveDemo.tapToStart}
        </h2>
        
        <div className="h-1.5 w-32 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mx-auto">
          <motion.div 
            className="h-full bg-blue-500"
            animate={{ width: `${volume}%` }}
            transition={{ type: 'tween', ease: 'linear', duration: 0.1 }}
          />
        </div>

        <p className={`text-sm font-medium ${isConnected ? 'text-green-600 dark:text-green-400' : 'text-gray-400 dark:text-gray-500'}`}>
          {status}
        </p>
      </div>
    </div>
  );
}
