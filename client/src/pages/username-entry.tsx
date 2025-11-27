import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MessageCircle, ArrowRight, Users } from "lucide-react";

interface UsernameEntryProps {
  onSubmit: (username: string) => void;
}

export default function UsernameEntry({ onSubmit }: UsernameEntryProps) {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedUsername = username.trim();
    
    if (!trimmedUsername) {
      setError("Veuillez entrer un pseudo");
      return;
    }
    
    if (trimmedUsername.length < 2) {
      setError("Le pseudo doit contenir au moins 2 caractères");
      return;
    }
    
    if (trimmedUsername.length > 20) {
      setError("Le pseudo ne peut pas dépasser 20 caractères");
      return;
    }
    
    onSubmit(trimmedUsername);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <MessageCircle className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2" data-testid="text-app-title">
            LiveChat
          </h1>
          <p className="text-muted-foreground">
            Discutez en temps réel avec d'autres utilisateurs
          </p>
        </div>

        <Card className="border-card-border">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-xl">Rejoindre le chat</CardTitle>
            <CardDescription>
              Choisissez un pseudo pour commencer à discuter
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Votre pseudo</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Ex: Alice, Bob, Charlie..."
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError("");
                  }}
                  className="h-11"
                  autoFocus
                  autoComplete="off"
                  maxLength={20}
                  data-testid="input-username"
                />
                {error && (
                  <p className="text-sm text-destructive" data-testid="text-username-error">
                    {error}
                  </p>
                )}
              </div>
              
              <Button 
                type="submit" 
                className="w-full h-11 gap-2"
                data-testid="button-join-chat"
              >
                Rejoindre
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Users className="w-4 h-4" />
                <span>Rejoignez des utilisateurs connectés</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
