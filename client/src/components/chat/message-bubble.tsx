import { useState } from "react";
import type { Message } from "@shared/schema";
import { cn } from "@/lib/utils";
import { SmilePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  currentUsername: string;
  onReaction: (messageId: string, emoji: string) => void;
}

const AVAILABLE_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🎉", "🔥", "👏"];

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MessageBubble({ message, isOwnMessage, currentUsername, onReaction }: MessageBubbleProps) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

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

  const handleReaction = (emoji: string) => {
    onReaction(message.id, emoji);
    setIsPopoverOpen(false);
  };

  return (
    <div
      className={cn(
        "flex flex-col max-w-[85%] sm:max-w-[70%] group",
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

      <div className="relative">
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

        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "absolute -right-8 top-1/2 -translate-y-1/2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity",
                isOwnMessage && "-left-8 -right-auto"
              )}
              data-testid={`button-add-reaction-${message.id}`}
            >
              <SmilePlus className="h-4 w-4" />
              <span className="sr-only">Ajouter une réaction</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-2" side={isOwnMessage ? "left" : "right"}>
            <div className="flex gap-1">
              {AVAILABLE_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleReaction(emoji)}
                  className="p-1.5 hover:bg-accent rounded text-lg transition-colors"
                  data-testid={`button-emoji-${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {message.reactions && message.reactions.length > 0 && (
        <div className={cn("flex flex-wrap gap-1 mt-1", isOwnMessage ? "mr-3" : "ml-3")}>
          {message.reactions.map((reaction) => {
            const hasReacted = reaction.users.includes(currentUsername);
            return (
              <button
                key={reaction.emoji}
                onClick={() => onReaction(message.id, reaction.emoji)}
                className={cn(
                  "flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-colors",
                  hasReacted
                    ? "bg-primary/20 text-primary border border-primary/30"
                    : "bg-muted hover:bg-accent"
                )}
                data-testid={`reaction-${message.id}-${reaction.emoji}`}
              >
                <span>{reaction.emoji}</span>
                <span>{reaction.users.length}</span>
              </button>
            );
          })}
        </div>
      )}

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
