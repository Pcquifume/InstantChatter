import { MessageCircle, LogOut, Wifi, WifiOff, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OnlineUsers } from "./online-users";
import type { User, RoomInfo } from "@shared/schema";

interface ChatHeaderProps {
  users: User[];
  currentUsername: string;
  isConnected: boolean;
  onDisconnect: () => void;
  currentRoom?: RoomInfo;
}

export function ChatHeader({ users, currentUsername, isConnected, onDisconnect, currentRoom }: ChatHeaderProps) {
  return (
    <header className="h-16 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center justify-between px-4 gap-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10">
          {currentRoom ? (
            <Hash className="w-5 h-5 text-primary" />
          ) : (
            <MessageCircle className="w-5 h-5 text-primary" />
          )}
        </div>
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold leading-tight" data-testid="text-chat-title">
            {currentRoom?.name || "LiveChat"}
          </h1>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {isConnected ? (
              <>
                <Wifi className="w-3 h-3 text-status-online" />
                <span>Connecté</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3 h-3 text-status-offline" />
                <span>Déconnecté</span>
              </>
            )}
            {currentRoom?.description && (
              <>
                <span className="mx-1">•</span>
                <span className="truncate max-w-[200px]">{currentRoom.description}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <OnlineUsers users={users} currentUsername={currentUsername} />

        <Button
          variant="ghost"
          size="icon"
          onClick={onDisconnect}
          title="Quitter le chat"
          data-testid="button-disconnect"
        >
          <LogOut className="w-5 h-5" />
          <span className="sr-only">Quitter</span>
        </Button>
      </div>
    </header>
  );
}
