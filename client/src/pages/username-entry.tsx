import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MessageCircle, ArrowRight, Users, AlertCircle } from "lucide-react";

interface UsernameEntryProps {
  onSubmit: (username: string) => void;
}

const RESERVED_USERNAMES = ["Admin", "System", "Server", "Moderator", "Bot", "Administrator"];

export default function UsernameEntry({ onSubmit }: UsernameEntryProps) {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const validateUsername = (input: string): string | null => {
    const trimmed = input.trim();

    if (!trimmed) {
      return "Veuillez entrer un pseudo";
    }

    if (trimmed.length < 3) {
      return "Le pseudo doit contenir au moins 3 caractères";
    }

    if (trimmed.length > 15) {
      return "Le pseudo ne peut pas dépasser 15 caractères";
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
      return "Le pseudo ne peut contenir que des lettres, chiffres, tirets et underscores";
    }

    if (RESERVED_USERNAMES.includes(trimmed)) {
      return "Ce pseudo est réservé";
    }

    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateUsername(username);
    if (validationError) {
      setError(validationError);
      return;
    }

    onSubmit(username.trim());
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUsername(value);
    setError("");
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
                  placeholder="Ex: Alice, Bob_123..."
                  value={username}
                  onChange={handleChange}
                  className="h-11"
                  autoFocus
                  autoComplete="off"
                  maxLength={15}
                  data-testid="input-username"
                />
                <p className="text-xs text-muted-foreground">
                  3-15 caractères, lettres, chiffres, tirets et underscores uniquement
                </p>
                {error && (
                  <div className="flex items-center gap-2 text-sm text-destructive" data-testid="text-username-error">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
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
