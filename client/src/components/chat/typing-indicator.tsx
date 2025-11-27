interface TypingIndicatorProps {
  typingUsers: string[];
  currentUsername: string;
}

export function TypingIndicator({ typingUsers, currentUsername }: TypingIndicatorProps) {
  const filteredUsers = typingUsers.filter((u) => u !== currentUsername);

  if (filteredUsers.length === 0) {
    return null;
  }

  let text: string;
  if (filteredUsers.length === 1) {
    text = `${filteredUsers[0]} est en train d'écrire`;
  } else if (filteredUsers.length === 2) {
    text = `${filteredUsers[0]} et ${filteredUsers[1]} sont en train d'écrire`;
  } else {
    text = `${filteredUsers.length} personnes sont en train d'écrire`;
  }

  return (
    <div className="px-4 py-2 text-xs text-muted-foreground flex items-center gap-2" data-testid="typing-indicator">
      <span className="flex gap-1">
        <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
        <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
        <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
      </span>
      <span>{text}...</span>
    </div>
  );
}
