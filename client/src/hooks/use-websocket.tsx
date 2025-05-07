import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

type MessageHandler = (data: any) => void;

interface WebSocketHookResult {
  isConnected: boolean;
  sendMessage: (type: string, payload?: any) => void;
  lastMessage: any | null;
  addMessageHandler: (type: string, handler: MessageHandler) => () => void;
}

export function useWebSocket(): WebSocketHookResult {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<any | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Store message handlers in a ref to avoid unnecessary re-renders
  const messageHandlers = useRef<Map<string, MessageHandler[]>>(new Map());

  // Connect to WebSocket
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    console.log("Connecting to WebSocket server at " + wsUrl);
    
    try {
      socketRef.current = new WebSocket(wsUrl);
      
      socketRef.current.onopen = () => {
        console.log("WebSocket connection established");
        setIsConnected(true);
        
        // Authenticate the connection if user is logged in
        if (user) {
          sendAuthMessage();
        }
      };
      
      socketRef.current.onclose = () => {
        console.log("WebSocket connection closed");
        setIsConnected(false);
        
        // Try to reconnect after a delay
        setTimeout(() => {
          if (socketRef.current?.readyState === WebSocket.CLOSED) {
            console.log("Attempting to reconnect...");
            // The useEffect will run again, creating a new connection
          }
        }, 5000);
      };
      
      socketRef.current.onerror = (error) => {
        console.error("WebSocket error:", error);
        toast({
          title: "Connection Error",
          description: "Unable to connect to real-time updates server. Please refresh the page.",
          variant: "destructive"
        });
      };
      
      socketRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log("Received WebSocket message:", data);
          
          // Set last message received
          setLastMessage(data);
          
          // Call appropriate message handlers
          if (data.type && messageHandlers.current.has(data.type)) {
            messageHandlers.current.get(data.type)?.forEach(handler => {
              handler(data);
            });
          }
          
          // Handle system messages
          if (data.type === "connection") {
            if (user) {
              sendAuthMessage();
            }
          }
        } catch (error) {
          console.error("Error parsing WebSocket message:", error);
        }
      };
    } catch (error) {
      console.error("Error creating WebSocket connection:", error);
      toast({
        title: "Connection Error",
        description: "Unable to connect to real-time updates server. Please refresh the page.",
        variant: "destructive"
      });
    }
    
    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [user, toast]);
  
  // Send authentication message
  const sendAuthMessage = useCallback(() => {
    if (socketRef.current && user && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: "auth",
          userId: user.id,
          role: user.role
        })
      );
    }
  }, [user]);
  
  // Send a message to the server
  const sendMessage = useCallback((type: string, payload: any = {}) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type,
          ...payload,
          timestamp: new Date().toISOString()
        })
      );
    } else {
      console.warn("WebSocket is not connected. Unable to send message.");
      toast({
        title: "Connection Error",
        description: "Unable to send update. Please check your connection.",
        variant: "destructive"
      });
    }
  }, [toast]);
  
  // Register a message handler
  const addMessageHandler = useCallback((type: string, handler: MessageHandler) => {
    if (!messageHandlers.current.has(type)) {
      messageHandlers.current.set(type, []);
    }
    messageHandlers.current.get(type)?.push(handler);
    
    // Return a function to remove the handler
    return () => {
      const handlers = messageHandlers.current.get(type);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index !== -1) {
          handlers.splice(index, 1);
        }
      }
    };
  }, []);
  
  return {
    isConnected,
    sendMessage,
    lastMessage,
    addMessageHandler
  };
}