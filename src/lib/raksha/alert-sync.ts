/**
 * Cross-tab sync between the Parent view and the Guardian view.
 * BroadcastChannel delivers events live to other open tabs; localStorage keeps
 * the alert history so a tab opened later still sees it (and is the fallback
 * channel through the `storage` event in browsers without BroadcastChannel).
 * Only short text summaries are stored — never audio or the full transcript.
 */
import type { ScamType } from "./detector";

export interface RakshaAlert {
  id: string;
  personId: string;
  personName: string;
  callerNumber: string;
  at: number;
  scamType: ScamType | null;
  scamLabel: string;
  summary: [string, string];
  confidence: number;
  source: "rules" | "ai";
  practice: boolean;
  /** names of the family members this alert was sent to */
  sentTo: string[];
}

export interface CallStatus {
  personId: string;
  state: "on-call" | "listening" | "danger" | "idle";
  at: number;
}

export type RakshaEvent =
  | { type: "alert"; alert: RakshaAlert }
  | { type: "alerts-cleared" }
  | { type: "people-updated" }
  | { type: "call-status"; status: CallStatus }
  | { type: "practice-request"; personId: string; at: number };

const ALERTS_KEY = "raksha.alerts.v1";
const EVENT_KEY = "raksha.last-event.v1";
const CHANNEL_NAME = "raksha";
const MAX_ALERTS = 50;

let channel: BroadcastChannel | null = null;
function getChannel(): BroadcastChannel | null {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return null;
  channel ??= new BroadcastChannel(CHANNEL_NAME);
  return channel;
}

export function loadAlerts(): RakshaAlert[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ALERTS_KEY);
    const list = raw ? (JSON.parse(raw) as RakshaAlert[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function emit(event: RakshaEvent): void {
  if (typeof window === "undefined") return;
  const ch = getChannel();
  if (ch) {
    ch.postMessage(event);
  } else {
    // Fallback: a storage write fires `storage` in every other tab.
    window.localStorage.setItem(EVENT_KEY, JSON.stringify({ ...event, nonce: Math.random() }));
  }
}

export function publishAlert(alert: RakshaAlert): void {
  const list = [alert, ...loadAlerts().filter((a) => a.id !== alert.id)].slice(0, MAX_ALERTS);
  window.localStorage.setItem(ALERTS_KEY, JSON.stringify(list));
  emit({ type: "alert", alert });
}

export function clearAlerts(): void {
  window.localStorage.removeItem(ALERTS_KEY);
  emit({ type: "alerts-cleared" });
}

/** Listen to events from other tabs. Returns an unsubscribe function. */
export function subscribe(onEvent: (event: RakshaEvent) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const listeners: Array<() => void> = [];

  if (typeof BroadcastChannel !== "undefined") {
    // A separate instance so messages sent from this same tab's singleton arrive too.
    const ch = new BroadcastChannel(CHANNEL_NAME);
    ch.onmessage = (e: MessageEvent<RakshaEvent>) => onEvent(e.data);
    listeners.push(() => ch.close());
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === EVENT_KEY && e.newValue && typeof BroadcastChannel === "undefined") {
      try {
        onEvent(JSON.parse(e.newValue) as RakshaEvent);
      } catch {
        /* ignore malformed */
      }
    }
    if (e.key === ALERTS_KEY && typeof BroadcastChannel === "undefined") {
      const latest = loadAlerts()[0];
      if (latest) onEvent({ type: "alert", alert: latest });
    }
  };
  window.addEventListener("storage", onStorage);
  listeners.push(() => window.removeEventListener("storage", onStorage));

  return () => listeners.forEach((off) => off());
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
