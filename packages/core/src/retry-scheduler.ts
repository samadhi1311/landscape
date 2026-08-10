export type RetryHandler = () => Promise<void>;

/**
 * Exponential backoff + jitter on reconnect / transport failure.
 * Drives Batch Upload after Connectivity Recovery (PRD §7.7 / §7.8).
 */
export class RetryScheduler {
  private attempt = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private running = false;
  private disposed = false;

  constructor(
    private onRetry: RetryHandler,
    private baseMs = 1000,
    private maxMs = 60_000,
    private onError?: (error: unknown, source: string) => void,
  ) {}

  start(): void {
    if (typeof window === "undefined") return;
    window.addEventListener("online", this.handleOnline);
    document.addEventListener("visibilitychange", this.handleVisibility);
  }

  stop(): void {
    this.disposed = true;
    this.clearTimer();
    if (typeof window === "undefined") return;
    window.removeEventListener("online", this.handleOnline);
    document.removeEventListener("visibilitychange", this.handleVisibility);
  }

  /** Schedule a retry after a transport failure. */
  schedule(): void {
    if (this.disposed) return;
    this.clearTimer();
    const delay = this.nextDelay();
    this.attempt += 1;
    this.timer = setTimeout(() => {
      void this.trigger();
    }, delay);
  }

  /** Immediate attempt (e.g. on reconnect). Resets backoff on success. */
  async trigger(): Promise<void> {
    if (this.disposed || this.running) return;
    this.running = true;
    this.clearTimer();
    try {
      await this.onRetry();
      this.attempt = 0;
    } catch (error) {
      this.onError?.(error, "retry-scheduler");
      this.schedule();
    } finally {
      this.running = false;
    }
  }

  reset(): void {
    this.attempt = 0;
    this.clearTimer();
  }

  private nextDelay(): number {
    const exp = Math.min(this.maxMs, this.baseMs * 2 ** this.attempt);
    const jitter = Math.random() * exp * 0.2;
    return Math.min(this.maxMs, Math.floor(exp * 0.9 + jitter));
  }

  private clearTimer(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private handleOnline = (): void => {
    this.attempt = 0;
    void this.trigger();
  };

  private handleVisibility = (): void => {
    if (document.visibilityState === "visible" && typeof navigator !== "undefined" && navigator.onLine) {
      void this.trigger();
    }
  };
}
