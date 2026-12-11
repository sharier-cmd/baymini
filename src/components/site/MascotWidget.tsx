import { X } from "lucide-react";
import { lazy, Suspense, useState } from "react";

import type { ChatItem } from "@/components/chat/BayminiChatPanel";
import { sendChatMessage } from "@/lib/chat.functions";
import { detectChatEmergency } from "@/lib/emergency";

const BayminiChatPanel = lazy(() => import("@/components/chat/BayminiChatPanel"));

const GREETING = "Hello! I am Baymini, your personal healthcare companion. Click me to chat!";
const WELCOME: ChatItem = {
  id: "welcome",
  role: "assistant",
  text: "Hello. I am Baymini, your personal healthcare companion. You can ask me anything about wellness, nutrition, fitness, or daily health habits!",
};

/** Original Baymini mascot: a soft, marshmallow-style white medical companion robot. */
function MascotSvg() {
  const body = { fill: "var(--surface)", stroke: "var(--border)", strokeWidth: 2 };
  return (
    <svg viewBox="0 0 96 96" role="img" aria-hidden="true" className="h-full w-full drop-shadow-md">
      <g className="mascot-breathe" style={{ transformOrigin: "48px 88px" }}>
        <ellipse cx="20" cy="60" rx="8" ry="15" transform="rotate(18 20 60)" {...body} />
        <g className="mascot-wave" style={{ transformOrigin: "72px 54px" }}>
          <ellipse cx="80" cy="46" rx="7" ry="13" transform="rotate(-30 80 46)" {...body} />
        </g>
        <ellipse cx="38" cy="84" rx="9" ry="6" {...body} />
        <ellipse cx="58" cy="84" rx="9" ry="6" {...body} />
        <path d="M48 34 C70 34 76 50 76 64 C76 80 64 86 48 86 C32 86 20 80 20 64 C20 50 26 34 48 34 Z" {...body} />
        <path d="M29 52 Q32 45 39 42" fill="none" stroke="var(--border)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        <ellipse cx="48" cy="24" rx="18" ry="13" {...body} />
        <g className="mascot-blink" style={{ transformOrigin: "48px 24px" }}>
          <line x1="40" y1="24" x2="56" y2="24" stroke="var(--foreground)" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="40" cy="24" r="3.2" fill="var(--foreground)" />
          <circle cx="56" cy="24" r="3.2" fill="var(--foreground)" />
        </g>
        <circle cx="60" cy="52" r="6.5" fill="var(--sage-soft)" stroke="var(--leaf)" strokeWidth="1.5" />
        <path d="M60 48.5 v7 M56.5 52 h7" stroke="var(--leaf)" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function MascotWidget() {
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [items, setItems] = useState<ChatItem[]>([WELCOME]);
  const [thinking, setThinking] = useState(false);

  async function send(text: string) {
    // Emergency check runs before the AI call so the warning shows instantly.
    const emergency = detectChatEmergency(text);
    const userItem: ChatItem = { id: crypto.randomUUID(), role: "user", text, emergency };
    const history = [...items, userItem];
    setItems(history);
    setThinking(true);
    const fail = (msg: string): ChatItem => ({ id: crypto.randomUUID(), role: "assistant", text: msg, error: true });
    try {
      const turns = history
        .filter((m) => m.id !== "welcome" && !m.error)
        .slice(-20)
        .map((m) => ({ role: m.role, text: m.text }));
      const res = await sendChatMessage({ data: { turns } });
      setItems((cur) => [
        ...cur,
        res.ok ? { id: crypto.randomUUID(), role: "assistant", text: res.data.reply } : fail(res.message),
      ]);
    } catch {
      setItems((cur) => [...cur, fail("Sorry, I could not reply just now. Please try again.")]);
    } finally {
      setThinking(false);
    }
  }

  return (
    <div className="pointer-events-none fixed bottom-3 right-3 z-40 flex flex-col items-end gap-2 sm:bottom-5 sm:right-5">
      {chatOpen ? (
        <Suspense fallback={null}>
          <BayminiChatPanel items={items} thinking={thinking} onSend={send} onClose={() => setChatOpen(false)} />
        </Suspense>
      ) : bubbleOpen ? (
        <div className="pointer-events-auto relative max-w-[220px] animate-fade-up rounded-2xl rounded-br-sm border border-border bg-card px-4 py-3 shadow-lift sm:max-w-[240px]">
          <button
            type="button"
            onClick={() => setBubbleOpen(false)}
            aria-label="Hide Baymini's message"
            className="absolute -left-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-soft transition-colors hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
          <p className="font-body text-xs leading-relaxed text-foreground sm:text-sm">{GREETING}</p>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => setChatOpen((o) => !o)}
        aria-label={chatOpen ? "Minimize Baymini chat" : "Chat with Baymini"}
        aria-expanded={chatOpen}
        className="pointer-events-auto h-16 w-16 rounded-full transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-20 sm:w-20"
      >
        <span className="mascot-float block h-full w-full">
          <MascotSvg />
        </span>
      </button>
    </div>
  );
}
