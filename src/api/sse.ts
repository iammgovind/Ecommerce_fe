import { API_BASE, getToken } from "@/api/client";
import type { RunEvent, RunStatus } from "@/api/types";

/**
 * Fetch-based Server-Sent Events client (EventSource cannot send the JWT header).
 * Reconnects automatically and resumes with Last-Event-ID so nothing is missed.
 */
export function watchRun(
  runId: string,
  onEvent: (event: RunEvent) => void,
  onState: (status: RunStatus) => void,
  signal: AbortSignal,
): Promise<void> {
  const token = getToken();
  if (!token) return Promise.resolve();

  let lastId = "";

  const consume = async (): Promise<void> => {
    const res = await fetch(`${API_BASE}/incidents/${runId}/stream`, {
      headers: {
        Authorization: `Bearer ${token}`,
        ...(lastId ? { "Last-Event-ID": lastId } : {}),
      },
      signal,
    });
    if (!res.ok) throw new Error(`Stream failed: ${res.status}`);
    if (!res.body) return;

    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value;
      const blocks = buffer.split("\n\n");
      buffer = blocks.pop() ?? "";
      for (const block of blocks) {
        if (!block.trim()) continue;
        const msg: Record<string, string> = {};
        for (const line of block.split("\n")) {
          if (line.startsWith(":")) continue; // keep-alive comment
          const i = line.indexOf(": ");
          if (i === -1) continue;
          msg[line.slice(0, i)] = line.slice(i + 2);
        }
        if (msg.id) lastId = msg.id;
        if (msg.event === "run_state" && msg.data) {
          const parsed = JSON.parse(msg.data) as { status: RunStatus };
          onState(parsed.status);
          continue;
        }
        if (msg.event && msg.data) {
          onEvent(JSON.parse(msg.data) as RunEvent);
        }
      }
    }
  };

  return (async () => {
    while (!signal.aborted) {
      try {
        await consume();
      } catch (err) {
        if (signal.aborted) return;
        // Network hiccup or server restart: back off briefly and resume.
        await new Promise((r) => setTimeout(r, 1500));
        void err;
      }
      if (signal.aborted) return;
    }
  })();
}
