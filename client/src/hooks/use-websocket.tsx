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
  
  // Pre-declare function references to avoid circular dependency errors
  const sendMessageRef = useRef<(type: string, payload?: any) => boolean>(() => false);
  const sendAuthMessageRef = useRef<() => void>(() => {});
  const sendSubscribeMessageRef = useRef<(channel: string) => void>(() => {});

  // Monitor connection status to detect network changes
  useEffect(() => {
    const handleOnline = () => {
      console.log("Network connection restored. Reconnecting WebSocket...");
      // Force reconnection when network comes back online
      if (socketRef.current?.readyState !== WebSocket.OPEN) {
        setReconnectCount(prev => prev + 1);
      }
    };

    const handleOffline = () => {
      console.log("Network connection lost. WebSocket will attempt to reconnect when online.");
      // No need to do anything, the onclose handler will handle reconnection
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Health check interval to detect zombie connections
  useEffect(() => {
    let pingInterval: NodeJS.Timeout | null = null;
    
    if (isConnected && socketRef.current?.readyState === WebSocket.OPEN) {
      pingInterval = setInterval(() => {
        try {
          // Send ping to keep connection alive and verify it's responsive
          sendMessageRef.current("ping", { timestamp: Date.now() });
        } catch (error) {
          console.warn("Failed to send ping, connection may be dead:", error);
          // Force socket to close if ping fails
          if (socketRef.current) {
            socketRef.current.close();
          }
        }
      }, 30000); // 30 second ping interval
    }
    
    return () => {
      if (pingInterval) {
        clearInterval(pingInterval);
      }
    };
  }, [isConnected]);

  // Connect to WebSocket
  useEffect(() => {
    const connectWebSocket = () => {
      // Don't create a new connection if we already have a working one
      if (socketRef.current?.readyState === WebSocket.OPEN || 
          socketRef.current?.readyState === WebSocket.CONNECTING) {
        return;
      }
      
      // Clean up any existing socket that might be in a bad state
      if (socketRef.current) {
        try {
          socketRef.current.close();
        } catch (err) {
          console.warn("Error closing existing socket:", err);
        }
        socketRef.current = null;
      }
      
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      console.log(`Connecting to WebSocket server at ${wsUrl} (attempt ${reconnectCount + 1})`);
      
      try {
        socketRef.current = new WebSocket(wsUrl);
        
        // Set a connection timeout
        const connectionTimeout = setTimeout(() => {
          if (socketRef.current?.readyState !== WebSocket.OPEN) {
            console.warn("WebSocket connection timed out");
            // Force close and let the onclose handler reconnect
            if (socketRef.current) {
              socketRef.current.close();
            }
          }
        }, 10000); // 10 second connection timeout
        
        socketRef.current.onopen = () => {
          console.log("WebSocket connection established successfully");
          clearTimeout(connectionTimeout);
          setIsConnected(true);
          setReconnectCount(0); // Reset reconnect counter on successful connection
          
          // Re-subscribe to all previously subscribed channels
          if (subscribedChannels.current.size > 0) {
            console.log("Re-subscribing to channels:", Array.from(subscribedChannels.current));
            Array.from(subscribedChannels.current).forEach(channel => {
              sendSubscribeMessageRef.current(channel);
            });
          }
          
          // Authenticate the connection if user is logged in
          if (user) {
            sendAuthMessageRef.current();
          }
        };
        
        socketRef.current.onclose = (event) => {
          clearTimeout(connectionTimeout);
          console.log(`WebSocket connection closed: code=${event.code}, reason=${event.reason || 'No reason provided'}`);
          setIsConnected(false);
          setIsAuthenticated(false);
          
          // If closed cleanly with code 1000, don't automatically reconnect
          // unless it was initiated by the server unexpectedly
          if (event.code === 1000 && event.reason === 'Client initiated close') {
            console.log("Clean close initiated by client, not reconnecting");
            return;
          }
          
          // Exponential backoff for reconnection with jitter
          const maxReconnectDelay = 30000; // 30 seconds max
          const baseDelay = 1000; // 1 second base
          const jitter = Math.random() * 1000; // Add randomness to prevent thundering herd
          const exponentialPart = baseDelay * Math.pow(1.5, Math.min(reconnectCount, 10));
          const reconnectDelay = Math.min(maxReconnectDelay, exponentialPart) + jitter;
          
          console.log(`Will attempt to reconnect in ${Math.round(reconnectDelay)}ms (attempt ${reconnectCount + 1})`);
          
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
          // Only show persistent errors after multiple reconnect attempts
          if (reconnectCount > 5) {
            toast({
              title: "Connection Issues",
              description: "Having trouble maintaining connection to real-time updates. Some features may be unavailable.",
              variant: "destructive",
              duration: 5000
            });
          }
        };
        
        socketRef.current.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            
            // Handle pong responses (reset watchdog)
            if (data.type === "pong") {
              // Connection verified as working
              return;
            }
            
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
        // Only show toast on initial connection failure (not reconnects)
        if (reconnectCount === 0) {
          toast({
            title: "Connection Error",
            description: "Unable to connect to real-time updates server. Will retry automatically.",
            variant: "destructive"
          });
        }
        
        // Setup reconnect anyway
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
        }
        
        reconnectTimeoutRef.current = setTimeout(() => {
          setReconnectCount(prevCount => prevCount + 1);
          connectWebSocket();
        }, 3000); // Faster retry on connection error
      }
    };
    
    connectWebSocket();
    
    // Cleanup on unmount
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      
      if (socketRef.current) {
        // Set reason so we know this was a clean close 
        socketRef.current.close(1000, 'Client initiated close');
      }
    };
  }, [user, toast, reconnectCount]);
  
  // Re-authenticate when user changes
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
  
  // Assign functions to refs
  useEffect(() => {
    sendMessageRef.current = sendMessage;
    sendAuthMessageRef.current = sendAuthMessage;
    sendSubscribeMessageRef.current = sendSubscribeMessage;
  }, [sendMessage, sendAuthMessage, sendSubscribeMessage]);
  
  // Re-authenticate when user changes
  useEffect(() => {
    if (isConnected && user && socketRef.current?.readyState === WebSocket.OPEN) {
      sendAuthMessage();
    }
  }, [user, isConnected, sendAuthMessage]);
  
  // Subscribe to a channel
  const subscribe = useCallback((channel: string) => {
    subscribedChannels.current.add(channel);
    
    if (isConnected && socketRef.current?.readyState === WebSocket.OPEN) {
      sendSubscribeMessageRef.current(channel);
    }
  }, [isConnected]);
  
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
  
  // Use the function reference from the ref for the public API
  const publicSendMessage = useCallback((type: string, payload?: any) => {
    return sendMessageRef.current(type, payload);
  }, []);

  return {
    isConnected,
    isAuthenticated,
    sendMessage: publicSendMessage,
    lastMessage,
    subscribe,
    unsubscribe,
    addMessageHandler,
    clientId
  };
}