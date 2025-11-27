import { useEffect, useRef } from "react";
import { useChat } from "@/hooks/use-chat";
import { useNotifications } from "@/hooks/use-notifications";
import { ChatHeader } from "@/components/chat/chat-header";
import { MessageList } from "@/components/chat/message-list";
import { ChatInput } from "@/components/chat/chat-input";
import { OnlineUsersPanel } from "@/components/chat/online-users";
import { RoomList } from "@/components/chat/room-list";
import { TypingIndicator } from "@/components/chat/typing-indicator";
import { Loader2 } from "lucide-react";

interface ChatProps {
  username: string;
  onDisconnect: () => void;
}

export default function Chat({ username, onDisconnect }: ChatProps) {
  const {
    messages,
    users,
    rooms,
    currentRoomId,
    isConnected,
    isConnecting,
    typingUsers,
    sendMessage,
    switchRoom,
    createRoom,
    sendTyping,
    toggleReaction,
    disconnect,
  } = useChat({ username });

  const { notifyNewMessage } = useNotifications({ enabled: true });
  const prevMessageCountRef = useRef(messages.length);

  useEffect(() => {
    if (messages.length > prevMessageCountRef.current) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage && lastMessage.username !== username && lastMessage.type !== "system") {
        notifyNewMessage();
      }
    }
    prevMessageCountRef.current = messages.length;
  }, [messages, username, notifyNewMessage]);

  const handleDisconnect = () => {
    disconnect();
    onDisconnect();
  };

  const currentRoom = rooms.find((r) => r.id === currentRoomId);

  if (isConnecting) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground" data-testid="text-connecting">
          Connexion en cours...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background" data-testid="container-chat">
      <aside className="hidden md:flex w-60 border-r border-border bg-card/30 flex-col">
        <RoomList
          rooms={rooms}
          currentRoomId={currentRoomId}
          onRoomSelect={switchRoom}
          onCreateRoom={createRoom}
        />
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <ChatHeader
          users={users}
          currentUsername={username}
          isConnected={isConnected}
          onDisconnect={handleDisconnect}
          currentRoom={currentRoom}
        />

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col min-w-0">
            <MessageList
              messages={messages}
              currentUsername={username}
              onReaction={toggleReaction}
            />
            <TypingIndicator typingUsers={typingUsers} currentUsername={username} />
            <ChatInput
              onSendMessage={sendMessage}
              onTyping={sendTyping}
              disabled={!isConnected}
            />
          </div>

          <OnlineUsersPanel users={users} currentUsername={username} />
        </div>
      </div>
    </div>
  );
}
