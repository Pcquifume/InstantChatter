import type { User } from "@shared/schema";
import { Users } from "lucide-react";

interface OnlineUsersProps {
  users: User[];
  currentUsername: string;
}

export function OnlineUsers({ users, currentUsername }: OnlineUsersProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1.5">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-online opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-status-online" />
        </span>
        <span className="text-sm font-medium" data-testid="text-online-count">
          {users.length}
        </span>
      </div>
      
      <div className="hidden sm:flex items-center gap-1 text-sm text-muted-foreground">
        <Users className="w-4 h-4" />
        <span>en ligne</span>
      </div>
    </div>
  );
}

interface OnlineUsersPanelProps {
  users: User[];
  currentUsername: string;
}

export function OnlineUsersPanel({ users, currentUsername }: OnlineUsersPanelProps) {
  return (
    <div className="hidden lg:block w-64 border-l border-border bg-card/50 p-4">
      <div className="flex items-center gap-2 mb-4">
        <Users className="w-4 h-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold">
          Utilisateurs en ligne ({users.length})
        </h3>
      </div>
      
      <div className="space-y-2" data-testid="container-online-users">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex items-center gap-2 p-2 rounded-lg"
            data-testid={`user-online-${user.id}`}
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-online opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-status-online" />
            </span>
            <span className="text-sm truncate">
              {user.username}
              {user.username === currentUsername && (
                <span className="text-muted-foreground ml-1">(vous)</span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
