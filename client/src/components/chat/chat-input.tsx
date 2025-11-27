import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Send, AlertCircle } from "lucide-react";

interface ChatInputProps {
  onSendMessage: (content: string) => void;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
}

const RATE_LIMIT_MS = 500;
const MAX_MESSAGE_LENGTH = 500;

export function ChatInput({ onSendMessage, onTyping, disabled }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [rateLimitWarning, setRateLimitWarning] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isTypingRef = useRef(false);
  const lastSendTimeRef = useRef(0);

  useEffect(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled]);

  const handleTypingStart = useCallback(() => {
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      onTyping(true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      onTyping(false);
    }, 2000);
  }, [onTyping]);

  const handleTypingStop = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    if (isTypingRef.current) {
      isTypingRef.current = false;
      onTyping(false);
    }
  }, [onTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedMessage = message.trim();
    if (!trimmedMessage || disabled) {
      return;
    }

    const now = Date.now();
    if (now - lastSendTimeRef.current < RATE_LIMIT_MS) {
      setRateLimitWarning(true);
      setTimeout(() => setRateLimitWarning(false), 2000);
      return;
    }

    lastSendTimeRef.current = now;
    onSendMessage(trimmedMessage);
    setMessage("");
    handleTypingStop();
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value.slice(0, MAX_MESSAGE_LENGTH);
    setMessage(value);
    if (value.trim()) {
      handleTypingStart();
    } else {
      handleTypingStop();
    }
  };

  const adjustTextareaHeight = () => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      const newHeight = Math.min(inputRef.current.scrollHeight, 120);
      inputRef.current.style.height = `${newHeight}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [message]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const remainingChars = MAX_MESSAGE_LENGTH - message.length;

  return (
    <div className="shrink-0 border-t border-border bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-2">
        {rateLimitWarning && (
          <div className="flex items-center gap-2 text-sm text-destructive px-2" data-testid="text-rate-limit-warning">
            <AlertCircle className="w-4 h-4" />
            <span>Attendez un peu avant d'envoyer un autre message</span>
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex items-end gap-3">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={message}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="Écrivez votre message..."
              disabled={disabled}
              rows={1}
              className="w-full resize-none rounded-2xl border border-input bg-card px-4 py-3 text-[15px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
              style={{ minHeight: "48px", maxHeight: "120px" }}
              data-testid="input-message"
            />
            <p className="text-xs text-muted-foreground mt-1 px-1">
              {message.length}/{MAX_MESSAGE_LENGTH}
            </p>
          </div>

          <Button
            type="submit"
            size="icon"
            disabled={disabled || !message.trim()}
            className="shrink-0 h-12 w-12 rounded-full"
            data-testid="button-send-message"
          >
            <Send className="w-5 h-5" />
            <span className="sr-only">Envoyer</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
