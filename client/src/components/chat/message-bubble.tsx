import type { Message } from "@shared/schema";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MessageBubble({ message, isOwnMessage }: MessageBubbleProps) {
  if (message.type === "system") {
    return (
      <div 
        className="flex justify-center py-2"
        data-testid={`message-system-${message.id}`}
      >
        <span className="text-xs text-muted-foreground italic px-4 py-1 bg-muted/50 rounded-full">
          {message.content}
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col max-w-[85%] sm:max-w-[70%]",
        isOwnMessage ? "self-end items-end" : "self-start items-start"
      )}
      data-testid={`message-bubble-${message.id}`}
    >
      {!isOwnMessage && (
        <span 
          className="text-xs font-semibold text-muted-foreground mb-1 ml-3"
          data-testid={`text-username-${message.id}`}
        >
          {message.username}
        </span>
      )}
      
      <div
        className={cn(
          "px-4 py-2.5 rounded-2xl break-words",
          isOwnMessage
            ? "bg-primary text-primary-foreground rounded-br-md"
            : "bg-card border border-card-border rounded-bl-md"
        )}
      >
        <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
          {message.content}
        </p>
      </div>
      
      <span 
        className={cn(
          "text-[10px] text-muted-foreground mt-1",
          isOwnMessage ? "mr-3" : "ml-3"
        )}
        data-testid={`text-timestamp-${message.id}`}
      >
        {formatTime(message.timestamp)}
      </span>
    </div>
  );
}
