import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

type MessageHandler = (data: any) => void;

interface WebSocketHookResult {
  isConnected: boolean;
  isAuthenticated: boolean;
  sendMessage: (type: string, payload?: any) => void;
  lastMessage: any | null;
  subscribe: (channel: string) => void;
  unsubscribe: (channel: string) => void;
  addMessageHandler: (type: string, handler: MessageHandler) => () => void;
  clientId: string | null;
}

export function useWebSocket(): WebSocketHookResult {
  const [isConnected, setIsConnected] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [clientId, setClientId] = useState<string | null>(null);
  const [lastMessage, setLastMessage] = useState<any | null>(null);
  const [reconnectCount, setReconnectCount] = useState(0);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Store message handlers in a ref to avoid unnecessary re-renders
  const messageHandlers = useRef<Map<string, MessageHandler[]>>(new Map());
  const subscribedChannels = useRef<Set<string>>(new Set());

  // Connect to WebSocket
  useEffect(() => {
    const connectWebSocket = () => {
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        return; // Already connected
      }
      
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      console.log("Connecting to WebSocket server at " + wsUrl);
      
      try {
        socketRef.current = new WebSocket(wsUrl);
        
        socketRef.current.onopen = () => {
          console.log("WebSocket connection established");
          setIsConnected(true);
          setReconnectCount(0); // Reset reconnect counter on successful connection
          
          // Re-subscribe to all previously subscribed channels
          if (subscribedChannels.current.size > 0) {
            console.log("Re-subscribing to channels:", [...subscribedChannels.current]);
            subscribedChannels.current.forEach(channel => {
              sendSubscribeMessage(channel);
            });
          }
          
          // Authenticate the connection if user is logged in
          if (user) {
            sendAuthMessage();
          }
        };
        
        socketRef.current.onclose = (event) => {
          console.log(`WebSocket connection closed: code=${event.code}, reason=${event.reason}`);
          setIsConnected(false);
          setIsAuthenticated(false);
          
          // Exponential backoff for reconnection
          const maxReconnectDelay = 30000; // 30 seconds
          const baseDelay = 1000; // 1 second
          const reconnectDelay = Math.min(
            maxReconnectDelay,
            baseDelay * Math.pow(1.5, Math.min(reconnectCount, 10))
          );
          
          console.log(`Will attempt to reconnect in ${reconnectDelay}ms (attempt ${reconnectCount + 1})`);
          
          // Clear any existing timeout
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
          }
          
          // Set new reconnect timeout
          reconnectTimeoutRef.current = setTimeout(() => {
            setReconnectCount(prevCount => prevCount + 1);
            connectWebSocket();
          }, reconnectDelay);
        };
        
        socketRef.current.onerror = (error) => {
          console.error("WebSocket error:", error);
          // Don't show toast on every error - the onclose handler will handle reconnection
        };
        
        socketRef.current.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            
            // Set last message received
            setLastMessage(data);
            
            // Handle specific message types
            if (data.type === "connection_established") {
              setClientId(data.clientId);
              if (user) {
                sendAuthMessage();
              }
            } else if (data.type === "authenticated") {
              setIsAuthenticated(true);
              console.log("WebSocket authenticated for user:", data.username);
            } else if (data.type === "auth_failed") {
              setIsAuthenticated(false);
              console.error("WebSocket authentication failed:", data.error);
            }
            
            // Call appropriate message handlers - both by type and by channel
            if (data.type && messageHandlers.current.has(data.type)) {
              messageHandlers.current.get(data.type)?.forEach(handler => {
                handler(data);
              });
            }
            
            // Also call handlers for channel (if present)
            if (data.channel && messageHandlers.current.has(`channel:${data.channel}`)) {
              messageHandlers.current.get(`channel:${data.channel}`)?.forEach(handler => {
                handler(data);
              });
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
    };
    
    connectWebSocket();
    
    // Cleanup on unmount
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [user, toast, reconnectCount]);
  
  // Re-authenticate when user changes
  useEffect(() => {
    if (isConnected && user && socketRef.current?.readyState === WebSocket.OPEN) {
      sendAuthMessage();
    }
  }, [user, isConnected]);
  
  // Send authentication message
  const sendAuthMessage = useCallback(() => {
    if (socketRef.current && user && socketRef.current.readyState === WebSocket.OPEN) {
      console.log("Sending authentication request for user:", user.id);
      socketRef.current.send(
        JSON.stringify({
          type: "authenticate",
          userId: user.id
        })
      );
    }
  }, [user]);
  
  // Send channel subscription message
  const sendSubscribeMessage = useCallback((channel: string) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: "subscribe",
          channel
        })
      );
    }
  }, []);
  
  // Send a message to the server
  const sendMessage = useCallback((type: string, payload: any = {}) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type,
          ...payload,
          timestamp: Date.now()
        })
      );
      return true;
    } else {
      console.warn("WebSocket is not connected. Unable to send message.");
      return false;
    }
  }, []);
  
  // Subscribe to a channel
  const subscribe = useCallback((channel: string) => {
    subscribedChannels.current.add(channel);
    
    if (isConnected && socketRef.current?.readyState === WebSocket.OPEN) {
      sendSubscribeMessage(channel);
    }
  }, [isConnected, sendSubscribeMessage]);
  
  // Unsubscribe from a channel
  const unsubscribe = useCallback((channel: string) => {
    subscribedChannels.current.delete(channel);
    
    if (isConnected && socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: "unsubscribe",
          channel
        })
      );
    }
  }, [isConnected]);
  
  // Register a message handler
  const addMessageHandler = useCallback((typeOrChannel: string, handler: MessageHandler) => {
    const key = typeOrChannel.startsWith("channel:") 
      ? typeOrChannel 
      : typeOrChannel;
      
    if (!messageHandlers.current.has(key)) {
      messageHandlers.current.set(key, []);
    }
    
    messageHandlers.current.get(key)?.push(handler);
    
    // Return a function to remove the handler
    return () => {
      const handlers = messageHandlers.current.get(key);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index !== -1) {
          handlers.splice(index, 1);
          
          // Clean up empty handler lists
          if (handlers.length === 0) {
            messageHandlers.current.delete(key);
          }
        }
      }
    };
  }, []);
  
  return {
    isConnected,
    isAuthenticated,
    sendMessage,
    lastMessage,
    subscribe,
    unsubscribe,
    addMessageHandler,
    clientId
  };
}