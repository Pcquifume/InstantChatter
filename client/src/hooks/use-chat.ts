import { useState, useEffect, useCallback, useRef } from "react";
import type { Message, User, WSMessage, RoomInfo } from "@shared/schema";

interface UseChatOptions {
  username: string;
  onConnectionChange?: (connected: boolean) => void;
}

export function useChat({ username, onConnectionChange }: UseChatOptions) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [rooms, setRooms] = useState<RoomInfo[]>([]);
  const [currentRoomId, setCurrentRoomId] = useState<string>("general");
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const typingTimeoutRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const connect = useCallback(() => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setIsConnecting(true);

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      setIsConnecting(false);
      setIsConnected(true);
      onConnectionChange?.(true);

      socket.send(JSON.stringify({ type: "join", username, roomId: "general" }));
    };

    socket.onmessage = (event) => {
      try {
        const data: WSMessage = JSON.parse(event.data);

        switch (data.type) {
          case "chat":
            setMessages((prev) => [...prev, data.message]);
            break;
          case "users":
            setUsers(data.users);
            break;
          case "rooms":
            setRooms(data.rooms);
            break;
          case "history":
            setMessages(data.messages);
            setCurrentRoomId(data.roomId);
            break;
          case "typing":
            if (data.isTyping) {
              setTypingUsers((prev) => {
                if (!prev.includes(data.username)) {
                  return [...prev, data.username];
                }
                return prev;
              });

              const existingTimeout = typingTimeoutRef.current.get(data.username);
              if (existingTimeout) {
                clearTimeout(existingTimeout);
              }

              const timeout = setTimeout(() => {
                setTypingUsers((prev) => prev.filter((u) => u !== data.username));
                typingTimeoutRef.current.delete(data.username);
              }, 3000);

              typingTimeoutRef.current.set(data.username, timeout);
            } else {
              setTypingUsers((prev) => prev.filter((u) => u !== data.username));
              const timeout = typingTimeoutRef.current.get(data.username);
              if (timeout) {
                clearTimeout(timeout);
                typingTimeoutRef.current.delete(data.username);
              }
            }
            break;
          case "reaction":
            setMessages((prev) =>
              prev.map((msg) => {
                if (msg.id === data.messageId) {
                  const reactions = msg.reactions || [];
                  const existingReaction = reactions.find((r) => r.emoji === data.emoji);

                  if (data.action === "add") {
                    if (existingReaction) {
                      if (!existingReaction.users.includes(data.username)) {
                        return {
                          ...msg,
                          reactions: reactions.map((r) =>
                            r.emoji === data.emoji
                              ? { ...r, users: [...r.users, data.username] }
                              : r
                          ),
                        };
                      }
                    } else {
                      return {
                        ...msg,
                        reactions: [...reactions, { emoji: data.emoji, users: [data.username] }],
                      };
                    }
                  } else {
                    return {
                      ...msg,
                      reactions: reactions
                        .map((r) =>
                          r.emoji === data.emoji
                            ? { ...r, users: r.users.filter((u) => u !== data.username) }
                            : r
                        )
                        .filter((r) => r.users.length > 0),
                    };
                  }
                }
                return msg;
              })
            );
            break;
        }
      } catch (error) {
        console.error("Failed to parse message:", error);
      }
    };

    socket.onclose = () => {
      setIsConnected(false);
      setIsConnecting(false);
      onConnectionChange?.(false);

      reconnectTimeoutRef.current = setTimeout(() => {
        if (username) {
          connect();
        }
      }, 3000);
    };

    socket.onerror = () => {
      socket.close();
    };

    socketRef.current = socket;
  }, [username, onConnectionChange]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    typingTimeoutRef.current.forEach((timeout) => clearTimeout(timeout));
    typingTimeoutRef.current.clear();

    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }

    setIsConnected(false);
    setMessages([]);
    setUsers([]);
    setRooms([]);
    setTypingUsers([]);
  }, []);

  const sendMessage = useCallback(
    (content: string) => {
      if (socketRef.current?.readyState === WebSocket.OPEN && content.trim()) {
        socketRef.current.send(
          JSON.stringify({ type: "message", content: content.trim(), roomId: currentRoomId })
        );
      }
    },
    [currentRoomId]
  );

  const switchRoom = useCallback((roomId: string) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: "switchRoom", roomId }));
      setTypingUsers([]);
    }
  }, []);

  const createRoom = useCallback((name: string, description?: string) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: "createRoom", name, description }));
    }
  }, []);

  const sendTyping = useCallback(
    (isTyping: boolean) => {
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(
          JSON.stringify({ type: "typing", roomId: currentRoomId, isTyping })
        );
      }
    },
    [currentRoomId]
  );

  const toggleReaction = useCallback(
    (messageId: string, emoji: string) => {
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        const message = messages.find((m) => m.id === messageId);
        const existingReaction = message?.reactions?.find((r) => r.emoji === emoji);
        const hasReacted = existingReaction?.users.includes(username);

        socketRef.current.send(
          JSON.stringify({
            type: "reaction",
            messageId,
            emoji,
            action: hasReacted ? "remove" : "add",
          })
        );
      }
    },
    [messages, username]
  );

  useEffect(() => {
    if (username) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [username, connect, disconnect]);

  return {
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
  };
}
