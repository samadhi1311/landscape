import type { LandscapeEvent } from "./types.js";

export type FlushHandler = (batch: LandscapeEvent[]) => Promise<void>;

export class Batcher {
  private buffer: LandscapeEvent[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private unloading = false;
  private flushing = false;

  constructor(
    private batchSize: number,
    private flushIntervalMs: number,
    private onFlush: FlushHandler,
    private onError?: (error: unknown, source: string) => void,
  ) {}

  start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => {
      void this.flush();
    }, this.flushIntervalMs);
    if (typeof window !== "undefined") {
      window.addEventListener("pagehide", this.handleUnload);
      document.addEventListener("visibilitychange", this.handleVisibility);
    }
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("pagehide", this.handleUnload);
      document.removeEventListener("visibilitychange", this.handleVisibility);
    }
  }

  push(event: LandscapeEvent): void {
    this.buffer.push(event);
    if (this.buffer.length >= this.batchSize) {
      void this.flush();
    }
  }

  async flush(): Promise<void> {
    if (this.buffer.length === 0 || this.flushing) return;
    this.flushing = true;
    const batch = this.buffer.splice(0, this.buffer.length);
    try {
      await this.onFlush(batch);
    } catch (error) {
      this.onError?.(error, "batcher.flush");
      this.buffer.unshift(...batch);
      throw error;
    } finally {
      this.flushing = false;
    }
  }

  private handleUnload = (): void => {
    this.unloading = true;
    void this.flush();
  };

  private handleVisibility = (): void => {
    if (document.visibilityState === "hidden") {
      void this.flush();
    }
  };

  get isUnloading(): boolean {
    return this.unloading;
  }
}
