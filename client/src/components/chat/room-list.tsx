import { useState } from "react";
import type { RoomInfo } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Hash, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface RoomListProps {
  rooms: RoomInfo[];
  currentRoomId: string;
  onRoomSelect: (roomId: string) => void;
  onCreateRoom: (name: string, description?: string) => void;
}

export function RoomList({ rooms, currentRoomId, onRoomSelect, onCreateRoom }: RoomListProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomDescription, setNewRoomDescription] = useState("");

  const handleCreateRoom = () => {
    if (newRoomName.trim()) {
      onCreateRoom(newRoomName.trim(), newRoomDescription.trim() || undefined);
      setNewRoomName("");
      setNewRoomDescription("");
      setIsDialogOpen(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-3 border-b border-border">
        <h2 className="text-sm font-semibold">Salons</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7" data-testid="button-create-room">
              <Plus className="h-4 w-4" />
              <span className="sr-only">Créer un salon</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Créer un nouveau salon</DialogTitle>
              <DialogDescription>
                Donnez un nom à votre salon de discussion.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="room-name">Nom du salon</Label>
                <Input
                  id="room-name"
                  placeholder="ex: Projets, Musique, Gaming..."
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  data-testid="input-room-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="room-description">Description (optionnel)</Label>
                <Input
                  id="room-description"
                  placeholder="De quoi parle ce salon ?"
                  value={newRoomDescription}
                  onChange={(e) => setNewRoomDescription(e.target.value)}
                  data-testid="input-room-description"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleCreateRoom} disabled={!newRoomName.trim()} data-testid="button-confirm-create-room">
                Créer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {rooms.map((room) => (
            <button
              key={room.id}
              onClick={() => onRoomSelect(room.id)}
              className={cn(
                "w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-left transition-colors hover-elevate",
                currentRoomId === room.id
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`button-room-${room.id}`}
            >
              <Hash className="h-4 w-4 shrink-0" />
              <span className="truncate">{room.name}</span>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
