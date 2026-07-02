import { EventLogEntry } from "../../../../types";
import { generateLogId } from "../../utils/system";

export interface DomainEventInput {
  eventName: string;
  triggerSource: string;
  payload: Record<string, unknown>;
  idPrefix: string;
}

/**
 * Collects domain events raised during a single business-engine run, in the
 * chronological order they actually happened (e.g. AccountCreated, then
 * AccountActivated for a create-and-activate flow).
 *
 * The UI's event log is rendered newest-first. `toLogPrepend()` returns the
 * events in reverse-chronological order so the most recent event lands on top
 * once spread onto the existing log — the same net ordering the original
 * component produced through its chained `setEventLog` calls.
 */
export class EventBus {
  private queue: EventLogEntry[] = [];

  publish(event: DomainEventInput, timestamp: string): EventLogEntry {
    const entry: EventLogEntry = {
      id: generateLogId(event.idPrefix),
      timestamp,
      eventName: event.eventName,
      triggerSource: event.triggerSource,
      payload: event.payload
    };
    this.queue.push(entry);
    return entry;
  }

  /** Chronological order (oldest first) — how the events actually occurred. */
  get events(): EventLogEntry[] {
    return [...this.queue];
  }

  /** Just the event names, in chronological order — handy for `eventsPublished`. */
  get publishedNames(): string[] {
    return this.queue.map((e) => e.eventName);
  }

  /** Newest-first order, ready to spread onto the front of the existing log. */
  toLogPrepend(): EventLogEntry[] {
    return [...this.queue].reverse();
  }
}
