import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { RetryScheduler } from "../src/retry-scheduler.js";

describe("RetryScheduler", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("backs off after failure and retries", async () => {
    let calls = 0;
    const scheduler = new RetryScheduler(async () => {
      calls += 1;
      if (calls < 2) throw new Error("fail");
    }, 1000, 10_000);

    scheduler.schedule();
    await vi.advanceTimersByTimeAsync(2000);
    expect(calls).toBe(1);

    await vi.advanceTimersByTimeAsync(5000);
    expect(calls).toBe(2);

    scheduler.stop();
  });

  it("triggers immediately on online", async () => {
    const onRetry = vi.fn(async () => {});
    const scheduler = new RetryScheduler(onRetry, 1000, 10_000);
    scheduler.start();
    window.dispatchEvent(new Event("online"));
    await vi.waitFor(() => expect(onRetry).toHaveBeenCalled());
    scheduler.stop();
  });
});
