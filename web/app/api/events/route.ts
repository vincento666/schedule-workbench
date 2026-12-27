import { getScheduleEventBus, type ScheduleChangedEvent } from "@schedule-workbench/core";
import { withScheduleHeaders } from "@/app/lib/schedule-http";
const encoder = new TextEncoder();
const frame = (event: string, data: unknown, id?: string) => `${id ? `id: ${id}\n` : ""}event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
async function getEvents(request: Request): Promise<Response> {
  const bus = getScheduleEventBus();
  const { epoch, revision } = bus.current();
  const lastEventId = request.headers.get("last-event-id");
  let cleanup = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(text));
      const sendChanged = (event: ScheduleChangedEvent) => send(frame("schedule/changed", event, `${event.epoch}:${event.revision}`));
      if (!lastEventId) {
        send(frame("schedule/ready", { type: "schedule/ready", epoch, revision }, `${epoch}:${revision}`));
      } else {
        const replay = bus.replaySince(lastEventId);
        if (replay.status === "resync") send(frame("schedule/resync", { type: "schedule/resync", epoch, revision, reason: replay.reason }));
        else for (const event of replay.events) sendChanged(event);
      }
      const unsubscribe = bus.subscribe(sendChanged);
      const heartbeat = setInterval(() => { try { send(": ping\n\n"); } catch { cleanup(); } }, 15000);
      cleanup = () => { clearInterval(heartbeat); unsubscribe(); };
      request.signal.addEventListener("abort", cleanup);
    },
    cancel() { cleanup(); },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform" } });
}
export const GET = withScheduleHeaders(getEvents);
