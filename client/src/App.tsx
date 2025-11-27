import { useState } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import UsernameEntry from "@/pages/username-entry";
import Chat from "@/pages/chat";

function App() {
  const [username, setUsername] = useState<string>("");

  const handleJoinChat = (name: string) => {
    setUsername(name);
  };

  const handleDisconnect = () => {
    setUsername("");
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        {username ? (
          <Chat username={username} onDisconnect={handleDisconnect} />
        ) : (
          <UsernameEntry onSubmit={handleJoinChat} />
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
