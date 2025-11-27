import { useEffect, useRef } from "react";
import type { Message } from "@shared/schema";
import { MessageBubble } from "./message-bubble";
import { MessageCircle } from "lucide-react";

interface MessageListProps {
  messages: Message[];
  currentUsername: string;
  onReaction: (messageId: string, emoji: string) => void;
}

export function MessageList({ messages, currentUsername, onReaction }: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
          <MessageCircle className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium mb-1" data-testid="text-empty-state-title">
          Aucun message pour l'instant
        </h3>
        <p className="text-sm text-muted-foreground max-w-xs" data-testid="text-empty-state-description">
          Soyez le premier à envoyer un message et démarrez la conversation !
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto p-4 space-y-3"
      data-testid="container-message-list"
    >
      {messages.map((message) => (
        <MessageBubble
          key={message.id}
          message={message}
          isOwnMessage={message.username === currentUsername}
          currentUsername={currentUsername}
          onReaction={onReaction}
        />
      ))}
      <div ref={scrollRef} />
    </div>
  );
}
