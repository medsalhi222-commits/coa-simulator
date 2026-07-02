import { describe, expect, it } from "vitest";
import { EventBus } from "./EventBus";

describe("EventBus", () => {
  it("starts empty", () => {
    const bus = new EventBus();
    expect(bus.events).toEqual([]);
    expect(bus.publishedNames).toEqual([]);
  });

  it("records events in chronological (publish) order", () => {
    const bus = new EventBus();
    bus.publish({ idPrefix: "evt-a", eventName: "First", triggerSource: "test", payload: {} }, "2026-01-01T00:00:00.000Z");
    bus.publish({ idPrefix: "evt-b", eventName: "Second", triggerSource: "test", payload: {} }, "2026-01-01T00:00:01.000Z");

    expect(bus.publishedNames).toEqual(["First", "Second"]);
    expect(bus.events.map((e) => e.eventName)).toEqual(["First", "Second"]);
  });

  it("returns events in reverse (newest-first) order for log prepending", () => {
    const bus = new EventBus();
    bus.publish({ idPrefix: "evt-a", eventName: "AccountCreated", triggerSource: "test", payload: {} }, "t1");
    bus.publish({ idPrefix: "evt-b", eventName: "AccountActivated", triggerSource: "test", payload: {} }, "t1");

    const prepend = bus.toLogPrepend();
    expect(prepend.map((e) => e.eventName)).toEqual(["AccountActivated", "AccountCreated"]);
  });

  it("assigns each event a unique id and preserves the given timestamp/payload", () => {
    const bus = new EventBus();
    const entry = bus.publish(
      { idPrefix: "evt-x", eventName: "SomethingHappened", triggerSource: "test.source", payload: { foo: "bar" } },
      "2026-07-01T00:00:00.000Z"
    );
    expect(entry.id).toMatch(/^evt-x-\d+$/);
    expect(entry.timestamp).toBe("2026-07-01T00:00:00.000Z");
    expect(entry.triggerSource).toBe("test.source");
    expect(entry.payload).toEqual({ foo: "bar" });
  });
});
