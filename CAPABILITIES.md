
# MyGeminiLive - Capabilities Guide

This document provides an overview of the features implemented in this sample application and how they utilize the Google AI Studio (Gemini) API.

## 1. Live Audio Conversation (Native Audio)

**Feature:** Real-time voice chat with the AI.
**Model:** `gemini-2.5-flash-native-audio-preview-09-2025`
**Implementation:**
-   **SDK:** Uses `ai.live.connect` from `@google/genai`.
-   **Audio Input:** Captures microphone audio using the Web Audio API and a custom AudioWorklet (`AudioRecorder`). It downsamples audio to 16kHz PCM before sending it to the model.
-   **Audio Output:** Receives raw PCM audio chunks from the model via WebSockets and plays them back using a custom `AudioPlayer` that schedules audio buffers for gapless playback.
-   **Interaction:** The session is persistent, allowing for back-and-forth conversation with interruption handling.

## Summary of Technologies

-   **Frontend:** React, Vite, Tailwind CSS, Framer Motion (for animations).
-   **AI Integration:** `@google/genai` SDK.
-   **Audio:** Native Web Audio API (AudioContext, AudioWorklet).
