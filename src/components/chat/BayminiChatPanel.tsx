import { Siren, X } from "lucide-react";
import { useEffect, useRef } from "react";

import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";

export type ChatItem = { id: string; role: "user" | "assistant"; text: string; emergency?: string[]; error?: boolean };

export default function BayminiChatPanel(props: {
  items: ChatItem[];
  thinking: boolean;
  onSend: (text: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!props.thinking) ref.current?.focus();
  }, [props.thinking]);

  return (
    <div
      role="dialog"
      aria-label="Chat with Baymini"
      className="pointer-events-auto flex h-[min(520px,calc(100dvh-8rem))] w-[min(360px,calc(100vw-1.5rem))] animate-fade-up flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-lift"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <p className="text-sm font-bold text-foreground">Baymini</p>
          <p className="font-body text-xs text-muted-foreground">Your personal healthcare companion</p>
        </div>
        <button
          type="button"
          onClick={props.onClose}
          aria-label="Minimize chat"
          className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <Conversation className="min-h-0">
        <ConversationContent className="gap-4 p-4 font-body">
          {props.items.map((m) => (
            <div key={m.id} className="flex flex-col gap-2">
              <Message from={m.role}>
                <MessageContent
                  className={
                    m.role === "user"
                      ? "group-[.is-user]:rounded-2xl group-[.is-user]:rounded-br-sm group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground"
                      : m.error
                        ? "text-muted-foreground"
                        : ""
                  }
                >
                  {m.role === "assistant" ? <MessageResponse>{m.text}</MessageResponse> : m.text}
                </MessageContent>
              </Message>
              {m.emergency?.length ? (
                <div role="alert" className="flex gap-2 rounded-2xl border-2 border-emergency bg-emergency-soft p-3 text-sm text-foreground">
                  <Siren className="h-5 w-5 shrink-0 text-emergency" />
                  <p>
                    <strong className="text-emergency">This could be an emergency.</strong> Call your local emergency
                    number (999 in Bangladesh) or go to the nearest emergency department now.
                  </p>
                </div>
              ) : null}
            </div>
          ))}
          {props.thinking ? <Shimmer className="text-sm">Thinking...</Shimmer> : null}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <div className="border-t border-border p-3">
        <PromptInput
          onSubmit={(msg) => {
            const t = msg.text.trim();
            if (t && !props.thinking) props.onSend(t);
          }}
        >
          <PromptInputTextarea ref={ref} maxLength={1500} placeholder="Ask about wellness, food, sleep..." className="font-body" />
          <PromptInputFooter className="justify-end">
            <PromptInputSubmit status={props.thinking ? "submitted" : "ready"} disabled={props.thinking} aria-label="Send" />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
