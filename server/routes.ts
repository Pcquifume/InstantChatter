import type { Express } from "express";
import { type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { randomUUID } from "crypto";
import type { Message, User, WSMessage } from "@shared/schema";

interface ConnectedClient {
  socket: WebSocket;
  user: User;
}

const connectedClients: Map<string, ConnectedClient> = new Map();
const messageHistory: Message[] = [];
const MAX_HISTORY = 100;

function broadcast(message: WSMessage, excludeId?: string) {
  const data = JSON.stringify(message);
  
  connectedClients.forEach((client, id) => {
    if (id !== excludeId && client.socket.readyState === WebSocket.OPEN) {
      client.socket.send(data);
    }
  });
}

function broadcastUsers() {
  const users = Array.from(connectedClients.values()).map((c) => c.user);
  const message: WSMessage = { type: "users", users };
  broadcast(message);
}

function addMessage(message: Message) {
  messageHistory.push(message);
  if (messageHistory.length > MAX_HISTORY) {
    messageHistory.shift();
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (socket: WebSocket) => {
    const clientId = randomUUID();
    let user: User | null = null;

    socket.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString());

        if (message.type === "join" && message.username) {
          user = {
            id: clientId,
            username: message.username,
          };

          connectedClients.set(clientId, { socket, user });

          socket.send(
            JSON.stringify({
              type: "history",
              messages: messageHistory,
            } as WSMessage)
          );

          const systemMessage: Message = {
            id: randomUUID(),
            username: "system",
            content: `${user.username} a rejoint le chat`,
            timestamp: Date.now(),
            type: "system",
          };
          addMessage(systemMessage);

          broadcast({ type: "chat", message: systemMessage });

          broadcastUsers();
        }

        if (message.type === "message" && message.content && user) {
          const chatMessage: Message = {
            id: randomUUID(),
            username: user.username,
            content: message.content.slice(0, 1000),
            timestamp: Date.now(),
            type: "message",
          };

          addMessage(chatMessage);

          const wsMessage: WSMessage = { type: "chat", message: chatMessage };
          broadcast(wsMessage);
        }
      } catch (error) {
        console.error("Error parsing message:", error);
      }
    });

    socket.on("close", () => {
      if (user) {
        connectedClients.delete(clientId);

        const systemMessage: Message = {
          id: randomUUID(),
          username: "system",
          content: `${user.username} a quitté le chat`,
          timestamp: Date.now(),
          type: "system",
        };
        addMessage(systemMessage);

        broadcast({ type: "chat", message: systemMessage });

        broadcastUsers();
      }
    });

    socket.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  return httpServer;
}
