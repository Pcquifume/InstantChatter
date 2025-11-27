import { useChat } from "@/hooks/use-chat";
import { ChatHeader } from "@/components/chat/chat-header";
import { MessageList } from "@/components/chat/message-list";
import { ChatInput } from "@/components/chat/chat-input";
import { OnlineUsersPanel } from "@/components/chat/online-users";
import { Loader2 } from "lucide-react";

interface ChatProps {
  username: string;
  onDisconnect: () => void;
}

export default function Chat({ username, onDisconnect }: ChatProps) {
  const { messages, users, isConnected, isConnecting, sendMessage, disconnect } = useChat({
    username,
  });

  const handleDisconnect = () => {
    disconnect();
    onDisconnect();
  };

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
    <div className="min-h-screen flex flex-col bg-background" data-testid="container-chat">
      <ChatHeader
        users={users}
        currentUsername={username}
        isConnected={isConnected}
        onDisconnect={handleDisconnect}
      />
      
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col">
          <MessageList messages={messages} currentUsername={username} />
          <ChatInput onSendMessage={sendMessage} disabled={!isConnected} />
        </div>
        
        <OnlineUsersPanel users={users} currentUsername={username} />
      </div>
    </div>
  );
}
