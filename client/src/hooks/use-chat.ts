import { useState, useEffect, useCallback, useRef } from "react";
import type { Message, User, WSMessage } from "@shared/schema";

interface UseChatOptions {
  username: string;
  onConnectionChange?: (connected: boolean) => void;
}

export function useChat({ username, onConnectionChange }: UseChatOptions) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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
      
      socket.send(JSON.stringify({ type: "join", username }));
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
          case "history":
            setMessages(data.messages);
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
    
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }
    
    setIsConnected(false);
    setMessages([]);
    setUsers([]);
  }, []);

  const sendMessage = useCallback((content: string) => {
    if (socketRef.current?.readyState === WebSocket.OPEN && content.trim()) {
      socketRef.current.send(JSON.stringify({ type: "message", content: content.trim() }));
    }
  }, []);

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
    isConnected,
    isConnecting,
    sendMessage,
    disconnect,
  };
}
