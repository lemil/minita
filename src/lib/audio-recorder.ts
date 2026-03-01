
import { AudioRecordingWorklet } from './audio-worklet';

export class AudioRecorder {
  private context: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private onDataAvailable: (data: ArrayBuffer) => void;

  constructor(onDataAvailable: (data: ArrayBuffer) => void) {
    this.onDataAvailable = onDataAvailable;
  }

  async start() {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.context = new AudioContext({ sampleRate: 16000 });
      
      // Create a Blob from the worklet code
      const blob = new Blob([AudioRecordingWorklet], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      
      await this.context.audioWorklet.addModule(url);
      
      this.source = this.context.createMediaStreamSource(this.mediaStream);
      this.workletNode = new AudioWorkletNode(this.context, 'audio-recorder-worklet');
      
      this.workletNode.port.onmessage = (event) => {
        // Event data is Float32Array from the worklet
        const float32Array = event.data;
        const int16Array = this.convertFloat32ToInt16(float32Array);
        this.onDataAvailable(int16Array.buffer);
      };
      
      this.source.connect(this.workletNode);
      this.workletNode.connect(this.context.destination);
    } catch (error) {
      console.error('Error starting audio recording:', error);
      throw error;
    }
  }

  stop() {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }
    if (this.workletNode) {
      this.workletNode.disconnect();
      this.workletNode = null;
    }
    if (this.source) {
      this.source.disconnect();
      this.source = null;
    }
    if (this.context) {
      this.context.close();
      this.context = null;
    }
  }

  private convertFloat32ToInt16(float32Array: Float32Array): Int16Array {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return int16Array;
  }
}
