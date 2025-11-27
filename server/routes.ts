import type { Express } from "express";
import { type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { randomUUID } from "crypto";
import type { Message, User, WSMessage, RoomInfo } from "@shared/schema";
import { usernameSchema } from "@shared/schema";
import { storage } from "./storage";

interface ConnectedClient {
  socket: WebSocket;
  user: User;
  currentRoomId: string;
  lastMessageTime: number;
  messageCount: number;
}

interface SpamTracker {
  messageCount: number;
  lastResetTime: number;
}

const connectedClients: Map<string, ConnectedClient> = new Map();
const typingUsers: Map<string, Set<string>> = new Map();
const spamTracker: Map<string, SpamTracker> = new Map();
const MESSAGES_PER_MINUTE = 30;
const RATE_LIMIT_MS = 500;

function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
    "/": "&#x2F;",
  };
  return text.replace(/[&<>"'\/]/g, (char) => map[char]);
}

function sanitizeMessage(text: string): string {
  let sanitized = escapeHtml(text);
  sanitized = sanitized.replace(/javascript:/gi, "");
  sanitized = sanitized.replace(/on\w+\s*=/gi, "");
  return sanitized.trim();
}

function isSpamming(clientId: string): boolean {
  const now = Date.now();
  let tracker = spamTracker.get(clientId);

  if (!tracker) {
    spamTracker.set(clientId, { messageCount: 1, lastResetTime: now });
    return false;
  }

  if (now - tracker.lastResetTime > 60000) {
    tracker.messageCount = 1;
    tracker.lastResetTime = now;
    return false;
  }

  tracker.messageCount++;
  return tracker.messageCount > MESSAGES_PER_MINUTE;
}

function broadcast(message: WSMessage, roomId?: string, excludeId?: string) {
  const data = JSON.stringify(message);

  connectedClients.forEach((client, id) => {
    if (id !== excludeId && client.socket.readyState === WebSocket.OPEN) {
      if (!roomId || client.currentRoomId === roomId) {
        client.socket.send(data);
      }
    }
  });
}

function broadcastToAll(message: WSMessage, excludeId?: string) {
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
  broadcastToAll(message);
}

async function broadcastRooms() {
  const dbRooms = await storage.getRooms();
  const roomInfos: RoomInfo[] = dbRooms.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description || undefined,
  }));
  const message: WSMessage = { type: "rooms", rooms: roomInfos };
  broadcastToAll(message);
}

function clearUserFromTyping(username: string, roomId?: string) {
  if (roomId) {
    const roomTyping = typingUsers.get(roomId);
    if (roomTyping && roomTyping.has(username)) {
      roomTyping.delete(username);
      broadcast(
        { type: "typing", username, roomId, isTyping: false } as WSMessage,
        roomId
      );
    }
  } else {
    typingUsers.forEach((users, room) => {
      if (users.has(username)) {
        users.delete(username);
        broadcast(
          { type: "typing", username, roomId: room, isTyping: false } as WSMessage,
          room
        );
      }
    });
  }
}

function dbMessageToMessage(dbMsg: any): Message {
  return {
    id: dbMsg.id,
    roomId: dbMsg.roomId,
    username: dbMsg.username,
    content: dbMsg.content,
    timestamp: new Date(dbMsg.createdAt).getTime(),
    type: dbMsg.type as "message" | "system",
    reactions: [],
  };
}

async function getMessagesWithReactions(roomId: string): Promise<Message[]> {
  const dbMessages = await storage.getMessages(roomId, 100);

  if (dbMessages.length === 0) {
    return [];
  }

  const messageIds = dbMessages.map((m) => m.id);
  const allReactions = await storage.getReactionsByMessageIds(messageIds);

  const reactionsByMessage = new Map<string, Map<string, string[]>>();
  for (const r of allReactions) {
    if (!reactionsByMessage.has(r.messageId)) {
      reactionsByMessage.set(r.messageId, new Map());
    }
    const emojiMap = reactionsByMessage.get(r.messageId)!;
    if (!emojiMap.has(r.emoji)) {
      emojiMap.set(r.emoji, []);
    }
    emojiMap.get(r.emoji)!.push(r.username);
  }

  return dbMessages.map((msg) => {
    const emojiMap = reactionsByMessage.get(msg.id);
    const reactions = emojiMap
      ? Array.from(emojiMap.entries()).map(([emoji, users]) => ({ emoji, users }))
      : [];

    return {
      ...dbMessageToMessage(msg),
      reactions,
    };
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await storage.initializeDefaultRoom();

  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (socket: WebSocket) => {
    const clientId = randomUUID();
    let user: User | null = null;

    socket.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());

        if (message.type === "join" && message.username) {
          const usernameValidation = usernameSchema.safeParse(message.username);
          if (!usernameValidation.success) {
            socket.send(JSON.stringify({ type: "error", message: "Invalid username" }));
            socket.close();
            return;
          }

          user = {
            id: clientId,
            username: usernameValidation.data,
          };

          const roomId = message.roomId || "general";
          connectedClients.set(clientId, {
            socket,
            user,
            currentRoomId: roomId,
            lastMessageTime: 0,
            messageCount: 0,
          });

          const dbRooms = await storage.getRooms();
          const roomInfos: RoomInfo[] = dbRooms.map((r) => ({
            id: r.id,
            name: r.name,
            description: r.description || undefined,
          }));
          socket.send(JSON.stringify({ type: "rooms", rooms: roomInfos } as WSMessage));

          const messagesWithReactions = await getMessagesWithReactions(roomId);
          socket.send(
            JSON.stringify({
              type: "history",
              messages: messagesWithReactions,
              roomId,
            } as WSMessage)
          );

          const systemMessage: Message = {
            id: randomUUID(),
            roomId,
            username: "system",
            content: `${user.username} a rejoint le chat`,
            timestamp: Date.now(),
            type: "system",
          };

          await storage.createMessage({
            id: systemMessage.id,
            roomId: systemMessage.roomId,
            username: systemMessage.username,
            content: systemMessage.content,
            type: systemMessage.type,
          });

          broadcast({ type: "chat", message: systemMessage }, roomId);
          broadcastUsers();
        }

        if (message.type === "switchRoom" && message.roomId && user) {
          const client = connectedClients.get(clientId);
          if (client && client.currentRoomId !== message.roomId) {
            const previousRoomId = client.currentRoomId;

            clearUserFromTyping(user.username, previousRoomId);

            const leaveMessage: Message = {
              id: randomUUID(),
              roomId: previousRoomId,
              username: "system",
              content: `${user.username} a quitté le salon`,
              timestamp: Date.now(),
              type: "system",
            };
            broadcast({ type: "chat", message: leaveMessage }, previousRoomId, clientId);

            client.currentRoomId = message.roomId;

            const joinMessage: Message = {
              id: randomUUID(),
              roomId: message.roomId,
              username: "system",
              content: `${user.username} a rejoint le salon`,
              timestamp: Date.now(),
              type: "system",
            };
            broadcast({ type: "chat", message: joinMessage }, message.roomId, clientId);

            const messagesWithReactions = await getMessagesWithReactions(message.roomId);
            socket.send(
              JSON.stringify({
                type: "history",
                messages: messagesWithReactions,
                roomId: message.roomId,
              } as WSMessage)
            );
          }
        }

        if (message.type === "createRoom" && message.name && user) {
          const newRoom = await storage.createRoom({
            id: randomUUID(),
            name: message.name,
            description: message.description || null,
          });

          await broadcastRooms();
        }

        if (message.type === "message" && message.content && message.roomId && user) {
          if (isSpamming(clientId)) {
            socket.send(JSON.stringify({ type: "error", message: "Vous envoyez trop de messages" }));
            return;
          }

          const client = connectedClients.get(clientId);
          if (!client) return;

          const now = Date.now();
          if (now - client.lastMessageTime < RATE_LIMIT_MS) {
            socket.send(JSON.stringify({ type: "error", message: "Attendez avant d'envoyer un autre message" }));
            return;
          }
          client.lastMessageTime = now;

          clearUserFromTyping(user.username, message.roomId);

          const sanitizedContent = sanitizeMessage(message.content);

          const chatMessage: Message = {
            id: randomUUID(),
            roomId: message.roomId,
            username: user.username,
            content: sanitizedContent,
            timestamp: Date.now(),
            type: "message",
            reactions: [],
          };

          await storage.createMessage({
            id: chatMessage.id,
            roomId: chatMessage.roomId,
            username: chatMessage.username,
            content: chatMessage.content,
            type: chatMessage.type,
          });

          const wsMessage: WSMessage = { type: "chat", message: chatMessage };
          broadcast(wsMessage, message.roomId);
        }

        if (message.type === "typing" && message.roomId && user) {
          if (!typingUsers.has(message.roomId)) {
            typingUsers.set(message.roomId, new Set());
          }

          const roomTyping = typingUsers.get(message.roomId)!;
          const wasTyping = roomTyping.has(user.username);

          if (message.isTyping && !wasTyping) {
            roomTyping.add(user.username);
            broadcast(
              {
                type: "typing",
                username: user.username,
                roomId: message.roomId,
                isTyping: true,
              } as WSMessage,
              message.roomId,
              clientId
            );
          } else if (!message.isTyping && wasTyping) {
            roomTyping.delete(user.username);
            broadcast(
              {
                type: "typing",
                username: user.username,
                roomId: message.roomId,
                isTyping: false,
              } as WSMessage,
              message.roomId,
              clientId
            );
          }
        }

        if (message.type === "reaction" && message.messageId && message.emoji && user) {
          if (message.action === "add") {
            await storage.addReaction({
              id: randomUUID(),
              messageId: message.messageId,
              username: user.username,
              emoji: message.emoji,
            });
          } else {
            await storage.removeReaction(message.messageId, user.username, message.emoji);
          }

          const client = connectedClients.get(clientId);
          if (client) {
            broadcast(
              {
                type: "reaction",
                messageId: message.messageId,
                emoji: message.emoji,
                username: user.username,
                action: message.action,
              } as WSMessage,
              client.currentRoomId
            );
          }
        }
      } catch (error) {
        console.error("Error parsing message:", error);
      }
    });

    socket.on("close", async () => {
      if (user) {
        const client = connectedClients.get(clientId);
        const roomId = client?.currentRoomId || "general";

        clearUserFromTyping(user.username);
        spamTracker.delete(clientId);
        connectedClients.delete(clientId);

        const systemMessage: Message = {
          id: randomUUID(),
          roomId,
          username: "system",
          content: `${user.username} a quitté le chat`,
          timestamp: Date.now(),
          type: "system",
        };

        await storage.createMessage({
          id: systemMessage.id,
          roomId: systemMessage.roomId,
          username: systemMessage.username,
          content: systemMessage.content,
          type: systemMessage.type,
        });

        broadcast({ type: "chat", message: systemMessage }, roomId);
        broadcastUsers();
      }
    });

    socket.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  return httpServer;
}
