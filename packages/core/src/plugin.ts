import { isolate } from "./errors.js";
import type {
  LandscapeEvent,
  Plugin,
  PluginContext,
} from "./types.js";

/**
 * Plugin host with lifecycle hooks and a per-plugin circuit breaker.
 */
export class PluginHost {
  private plugins: Plugin[] = [];
  private failures = new Map<string, number>();
  private disabled = new Set<string>();

  constructor(
    private threshold = 3,
    private reportError?: (error: unknown, source: string) => void,
  ) {}

  register(plugin: Plugin): boolean {
    if (this.plugins.some((p) => p.name === plugin.name)) return false;
    this.plugins.push(plugin);
    return true;
  }

  registerMany(plugins: Plugin[]): void {
    for (const plugin of plugins) this.register(plugin);
  }

  onInit(ctx: PluginContext): void {
    this.forEach("onInit", (plugin) => plugin.onInit?.(ctx));
  }

  initOne(plugin: Plugin, ctx: PluginContext): void {
    this.run(plugin, "onInit", () => plugin.onInit?.(ctx));
  }

  onBeforeTrack(event: LandscapeEvent): LandscapeEvent | null {
    let current: LandscapeEvent | null = event;
    for (const plugin of this.active()) {
      if (!plugin.onBeforeTrack || !current) continue;
      const result = this.run(plugin, "onBeforeTrack", () => plugin.onBeforeTrack!(current!));
      if (result === null) return null;
      if (result) current = result;
    }
    return current;
  }

  onAfterTrack(event: LandscapeEvent): void {
    this.forEach("onAfterTrack", (plugin) => plugin.onAfterTrack?.(event));
  }

  onFlush(batch: LandscapeEvent[]): void {
    this.forEach("onFlush", (plugin) => plugin.onFlush?.(batch));
  }

  notifyError(err: unknown, source: string): void {
    this.forEach("onError", (plugin) => plugin.onError?.(err, source));
  }

  private active(): Plugin[] {
    return this.plugins.filter((p) => !this.disabled.has(p.name));
  }

  private forEach(hook: string, fn: (plugin: Plugin) => void): void {
    for (const plugin of this.active()) {
      this.run(plugin, hook, () => {
        fn(plugin);
      });
    }
  }

  private run<T>(plugin: Plugin, hook: string, fn: () => T): T | undefined {
    let failed = false;
    const wrapped = isolate(
      fn,
      (error, source) => {
        failed = true;
        this.recordFailure(plugin.name);
        this.reportError?.(error, source);
      },
      `plugin.${plugin.name}.${hook}`,
    );
    const result = wrapped();
    if (!failed) this.failures.set(plugin.name, 0);
    return result;
  }

  private recordFailure(name: string): void {
    const next = (this.failures.get(name) ?? 0) + 1;
    this.failures.set(name, next);
    if (next >= this.threshold) this.disabled.add(name);
  }
}
