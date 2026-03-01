
export class AudioPlayer {
  private context: AudioContext;
  private queue: Float32Array[] = [];
  private isPlaying = false;
  private scheduledTime = 0;
  private sampleRate: number;

  constructor(sampleRate = 24000) {
    this.sampleRate = sampleRate;
    this.context = new AudioContext({ sampleRate });
  }

  async resume() {
    if (this.context.state === 'suspended') {
      await this.context.resume();
    }
  }

  async play(pcmData: ArrayBuffer) {
    await this.resume();

    const float32Array = this.convertInt16ToFloat32(new Int16Array(pcmData));
    this.queue.push(float32Array);
    
    if (!this.isPlaying) {
      this.scheduleNextBuffer();
    }
  }

  private convertInt16ToFloat32(int16Array: Int16Array): Float32Array {
    const float32Array = new Float32Array(int16Array.length);
    for (let i = 0; i < int16Array.length; i++) {
      float32Array[i] = int16Array[i] / 32768;
    }
    return float32Array;
  }

  private scheduleNextBuffer() {
    while (this.queue.length > 0) {
      this.isPlaying = true;
      const float32Data = this.queue.shift()!;
      const buffer = this.context.createBuffer(1, float32Data.length, this.sampleRate);
      buffer.getChannelData(0).set(float32Data);

      const source = this.context.createBufferSource();
      source.buffer = buffer;
      source.connect(this.context.destination);

      const currentTime = this.context.currentTime;
      if (this.scheduledTime < currentTime) {
        this.scheduledTime = currentTime;
      }

      source.start(this.scheduledTime);
      this.scheduledTime += buffer.duration;
    }
    this.isPlaying = false;
  }

  stop() {
    this.context.close();
    this.queue = [];
    this.isPlaying = false;
    this.scheduledTime = 0;
    this.context = new AudioContext({ sampleRate: this.sampleRate });
  }
}
