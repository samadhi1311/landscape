import type { LandscapeEvent } from "../types.js";

export interface Transport {
  send(batch: LandscapeEvent[]): Promise<void>;
}
