import { useState, useEffect } from "react";
import { useMessaging, type ChatChannel, type ChatMessage } from "@/hooks/use-messaging";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Search, Send, Plus, MoreVertical, X, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const MessagingLayout = () => {
  const { user } = useAuth();
  const {
    channels,
    messages,
    activeChannel,
    isLoadingChannels,
    isLoadingMessages,
    fetchChannels,
    fetchMessages,
    sendMessage,
    deleteMessage,
    searchUsers,
    createGroupChannel,
    startDirectMessage,
    setActiveChannel
  } = useMessaging();

  const [newMessage, setNewMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<string>("chats");

  // Load channels on initial render
  useEffect(() => {
    fetchChannels();
  }, [fetchChannels]);

  // Handle search for users
  const handleSearch = async () => {
    if (!searchTerm) return;
    
    setIsSearching(true);
    try {
      const results = await searchUsers(searchTerm);
      setSearchResults(results);
    } catch (error) {
      console.error("Error searching for users:", error);
    } finally {
      setIsSearching(false);
    }
  };

  // Start conversation with a user
  const handleStartConversation = async (userId: number) => {
    try {
      await startDirectMessage(userId);
      setShowUserSearch(false);
      setSearchTerm("");
      setSearchResults([]);
    } catch (error) {
      console.error("Error starting conversation:", error);
    }
  };

  // Send a new message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChannel || !newMessage.trim()) return;
    
    try {
      await sendMessage(activeChannel, newMessage);
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  // Create a new group chat
  const handleCreateGroup = async () => {
    if (!newGroupName || selectedUsers.length === 0) return;
    
    try {
      await createGroupChannel(newGroupName, selectedUsers);
      setNewGroupName("");
      setSelectedUsers([]);
    } catch (error) {
      console.error("Error creating group:", error);
    }
  };

  // Toggle user selection for group chat
  const toggleUserSelection = (userId: number) => {
    setSelectedUsers(prev => 
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  // Get active channel details
  const getActiveChannelDetails = () => {
    if (!activeChannel) return null;
    return channels.find(c => c.id === activeChannel);
  };

  return (
    <div className="flex flex-col h-full">
      <Tabs 
        defaultValue="chats" 
        className="w-full h-full"
        value={activeTab}
        onValueChange={setActiveTab}
      >
        <div className="border-b px-4">
          <TabsList className="w-full h-14 grid-cols-2">
            <TabsTrigger value="chats" className="text-sm">Messages</TabsTrigger>
            <TabsTrigger value="contacts" className="text-sm">Contacts</TabsTrigger>
          </TabsList>
        </div>

        <div className="flex h-[calc(100%-3.5rem)]">
          {/* Left sidebar */}
          <TabsContent value="chats" className="h-full flex flex-col border-r w-80">
            <div className="p-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Chats</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Plus className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Chat</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Input
                        placeholder="Search for users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                      />
                      <Button 
                        onClick={handleSearch} 
                        variant="secondary" 
                        size="sm" 
                        className="w-full"
                        disabled={isSearching}
                      >
                        {isSearching ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
                        Search
                      </Button>
                    </div>
                    
                    {searchResults.length > 0 && (
                      <ScrollArea className="h-[200px] border rounded-md p-2">
                        {searchResults.map(user => (
                          <div 
                            key={user.id} 
                            className="flex items-center justify-between p-2 hover:bg-secondary rounded-md cursor-pointer"
                            onClick={() => handleStartConversation(user.id)}
                          >
                            <div className="flex items-center space-x-2">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium">{user.fullName || user.username}</p>
                                <p className="text-xs text-muted-foreground">{user.email}</p>
                              </div>
                            </div>
                            <Button variant="ghost" size="sm">
                              <UserPlus className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </ScrollArea>
                    )}
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            
            <div className="px-4 pb-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search messages..."
                  className="pl-8"
                />
              </div>
            </div>
            
            <ScrollArea className="flex-1">
              {isLoadingChannels ? (
                <div className="flex justify-center items-center h-40">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : channels.length === 0 ? (
                <div className="text-center p-8 text-muted-foreground">
                  <p>No conversations yet.</p>
                  <p className="text-sm mt-1">Start a new chat by clicking the + button.</p>
                </div>
              ) : (
                <div className="space-y-1 p-2">
                  {channels.map(channel => (
                    <div
                      key={channel.id}
                      className={cn(
                        "flex items-center space-x-3 p-2 rounded-md cursor-pointer",
                        activeChannel === channel.id ? "bg-secondary" : "hover:bg-secondary/50"
                      )}
                      onClick={() => {
                        fetchMessages(channel.id);
                        setActiveTab("chats");
                      }}
                    >
                      {channel.type === 'direct' && channel.otherMembers && channel.otherMembers.length > 0 ? (
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={channel.otherMembers[0].profileImageUrl || ''} />
                          <AvatarFallback>
                            {(channel.otherMembers[0].fullName || channel.otherMembers[0].username || '?').charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      ) : (
                        <Avatar className="h-10 w-10">
                          <AvatarFallback>{(channel.name || 'G').charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                      )}
                      
                      <div className="flex-1 overflow-hidden">
                        <div className="flex justify-between items-start">
                          <p className="font-medium truncate">
                            {channel.type === 'direct' && channel.otherMembers && channel.otherMembers.length > 0
                              ? (channel.otherMembers[0].fullName || channel.otherMembers[0].username)
                              : (channel.name || 'Group Chat')}
                          </p>
                          {channel.lastMessageAt && (
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(channel.lastMessageAt), 'HH:mm')}
                            </span>
                          )}
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="text-sm text-muted-foreground truncate">
                            {channel.lastMessage 
                              ? (channel.lastMessage.isDeleted 
                                  ? '[Message deleted]' 
                                  : channel.lastMessage.content.substring(0, 30) + (channel.lastMessage.content.length > 30 ? '...' : ''))
                              : 'No messages yet'}
                          </p>
                          {channel.unreadCount > 0 && (
                            <span className="bg-primary text-primary-foreground text-xs rounded-full h-5 min-w-[20px] flex items-center justify-center px-1">
                              {channel.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
          
          <TabsContent value="contacts" className="h-full flex flex-col border-r w-80">
            <div className="p-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Contacts</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <UserPlus className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Contact</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Input
                        placeholder="Search for users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                      />
                      <Button 
                        onClick={handleSearch} 
                        variant="secondary" 
                        size="sm" 
                        className="w-full"
                        disabled={isSearching}
                      >
                        {isSearching ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
                        Search
                      </Button>
                    </div>
                    
                    {searchResults.length > 0 && (
                      <ScrollArea className="h-[200px] border rounded-md p-2">
                        {searchResults.map(user => (
                          <div 
                            key={user.id} 
                            className="flex items-center justify-between p-2 hover:bg-secondary rounded-md cursor-pointer"
                            onClick={() => handleStartConversation(user.id)}
                          >
                            <div className="flex items-center space-x-2">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium">{user.fullName || user.username}</p>
                                <p className="text-xs text-muted-foreground">{user.email}</p>
                              </div>
                            </div>
                            <Button variant="ghost" size="sm">
                              <UserPlus className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </ScrollArea>
                    )}
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            
            <div className="px-4 pb-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search contacts..."
                  className="pl-8"
                />
              </div>
            </div>
            
            <ScrollArea className="flex-1">
              {isSearching ? (
                <div className="flex justify-center items-center h-40">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="p-4 text-center text-muted-foreground">
                  <p>Search for users to connect with them</p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>
          
          {/* Main chat area */}
          <div className="flex-1 flex flex-col h-full">
            {!activeChannel ? (
              <div className="flex-1 flex items-center justify-center bg-secondary/30">
                <div className="text-center p-8">
                  <h3 className="text-xl font-medium mb-2">Welcome to Messaging</h3>
                  <p className="text-muted-foreground mb-4">Select a conversation to start messaging</p>
                  <Button onClick={() => setShowUserSearch(true)}>
                    Start a new conversation
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {/* Chat header */}
                <div className="border-b p-4 flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    {getActiveChannelDetails()?.type === 'direct' && getActiveChannelDetails()?.otherMembers && getActiveChannelDetails()?.otherMembers.length > 0 ? (
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={getActiveChannelDetails()?.otherMembers[0].profileImageUrl || ''} />
                        <AvatarFallback>
                          {(getActiveChannelDetails()?.otherMembers[0].fullName || getActiveChannelDetails()?.otherMembers[0].username || '?').charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    ) : (
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>{(getActiveChannelDetails()?.name || 'G').charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    )}
                    
                    <div>
                      <h3 className="font-medium">
                        {getActiveChannelDetails()?.type === 'direct' && getActiveChannelDetails()?.otherMembers && getActiveChannelDetails()?.otherMembers.length > 0
                          ? (getActiveChannelDetails()?.otherMembers[0].fullName || getActiveChannelDetails()?.otherMembers[0].username)
                          : (getActiveChannelDetails()?.name || 'Group Chat')}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {getActiveChannelDetails()?.type === 'direct'
                          ? 'Direct message'
                          : `${getActiveChannelDetails()?.otherMembers.length + 1} members`}
                      </p>
                    </div>
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>View profile</DropdownMenuItem>
                      <DropdownMenuItem>Mute notifications</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">Block user</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                {/* Chat messages */}
                <ScrollArea className="flex-1 p-4">
                  {isLoadingMessages ? (
                    <div className="flex justify-center items-center h-full">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center text-muted-foreground">
                        <p>No messages yet</p>
                        <p className="text-sm">Send the first message to start the conversation</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map(message => (
                        <div
                          key={message.id}
                          className={cn(
                            "flex",
                            message.senderId === user?.id ? "justify-end" : "justify-start"
                          )}
                        >
                          <div className="flex items-start gap-2 max-w-[75%]">
                            {message.senderId !== user?.id && (
                              <Avatar className="h-8 w-8 mt-0.5">
                                <AvatarImage src={message.sender?.profileImageUrl || ''} />
                                <AvatarFallback>
                                  {(message.sender?.fullName || message.sender?.username || '?').charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                            )}
                            
                            <div>
                              <div className="flex items-center gap-2">
                                {message.senderId !== user?.id && (
                                  <span className="text-sm font-medium">
                                    {message.sender?.fullName || message.sender?.username || 'Unknown'}
                                  </span>
                                )}
                                <span className="text-xs text-muted-foreground">
                                  {format(new Date(message.sentAt), 'HH:mm')}
                                </span>
                              </div>
                              
                              <div
                                className={cn(
                                  "rounded-lg p-3 mt-1",
                                  message.senderId === user?.id
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-secondary"
                                )}
                              >
                                {message.isDeleted ? (
                                  <p className="italic text-muted-foreground">This message was deleted</p>
                                ) : (
                                  <p className="whitespace-pre-wrap">{message.content}</p>
                                )}
                              </div>
                            </div>
                            
                            {message.senderId === user?.id && !message.isDeleted && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => deleteMessage(message.id)}>
                                    Delete message
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
                
                {/* Chat input */}
                <div className="border-t p-4">
                  <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1"
                    />
                    <Button type="submit" size="icon" disabled={!newMessage.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      </Tabs>
      
      {/* User search dialog */}
      <Dialog open={showUserSearch} onOpenChange={setShowUserSearch}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Find Users</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Input
                placeholder="Search for users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <Button 
                onClick={handleSearch} 
                variant="secondary" 
                size="sm" 
                className="w-full"
                disabled={isSearching}
              >
                {isSearching ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
                Search
              </Button>
            </div>
            
            {searchResults.length > 0 && (
              <ScrollArea className="h-[200px] border rounded-md p-2">
                {searchResults.map(user => (
                  <div 
                    key={user.id} 
                    className="flex items-center justify-between p-2 hover:bg-secondary rounded-md cursor-pointer"
                    onClick={() => handleStartConversation(user.id)}
                  >
                    <div className="flex items-center space-x-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{user.fullName || user.username}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <UserPlus className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </ScrollArea>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUserSearch(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MessagingLayout;