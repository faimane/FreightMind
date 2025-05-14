import { useState, useEffect, useRef } from "react";
import { useMessaging } from "@/hooks/use-messaging";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Loader2, Search, Send, Plus, MoreVertical, 
  X, UserPlus, Users, MessageCircle, Trash2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";
import { useLanguage } from "@/lib/language-context";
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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const MessagingLayout = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const messageEndRef = useRef<HTMLDivElement>(null);
  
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
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  // Load channels on initial render
  useEffect(() => {
    fetchChannels();
  }, [fetchChannels]);

  // Load messages when active channel changes
  useEffect(() => {
    if (activeChannel) {
      fetchMessages(activeChannel);
    }
  }, [activeChannel, fetchMessages]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle search for users
  const handleSearch = async () => {
    if (!searchTerm) return;
    
    setIsSearching(true);
    try {
      const results = await searchUsers(searchTerm);
      setSearchResults(results.filter((u: any) => u.id !== user?.id));
    } catch (error) {
      console.error("Error searching for users:", error);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle sending a new message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChannel) return;

    const success = await sendMessage(activeChannel, newMessage);
    if (success) {
      setNewMessage("");
    }
  };

  // Handle creating a new group
  const handleCreateGroup = async () => {
    if (!newGroupName.trim() || selectedUsers.length === 0) return;
    
    const success = await createGroupChannel(newGroupName, selectedUsers);
    if (success) {
      setNewGroupName("");
      setSelectedUsers([]);
      setShowCreateGroup(false);
      fetchChannels();
    }
  };

  // Handle starting a direct message
  const handleStartDirectMessage = async (userId: number) => {
    await startDirectMessage(userId);
    setShowUserSearch(false);
    setSearchTerm("");
    setSearchResults([]);
  };

  // Get active channel data
  const activeChannelData = channels.find(channel => channel.id === activeChannel);

  // Get channel display name
  const getChannelDisplayName = (channel: any) => {
    if (channel.type === 'direct' && channel.otherMembers?.length) {
      return channel.otherMembers[0]?.fullName || 'Unknown User';
    }
    return channel.name || 'Unnamed Channel';
  };

  // Get user initials for avatar fallback
  const getUserInitials = (name: string) => {
    if (!name) return "?";
    return name.split(' ')
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  // Render timestamp in appropriate format
  const formatTimestamp = (timestamp: string | Date) => {
    const date = new Date(timestamp);
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    
    if (isToday) {
      return format(date, 'h:mm a');
    } else {
      return format(date, 'MMM d, h:mm a');
    }
  };

  return (
    <div className="flex h-full">
      {/* Sidebar / Channels List */}
      <div className="w-1/4 border-r border-border h-full flex flex-col">
        <div className="p-3 border-b border-border flex justify-between items-center">
          <h2 className="font-semibold text-sm">{t('messaging.messages')}</h2>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setShowUserSearch(true)}
            >
              <MessageCircle className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setShowCreateGroup(true)}
            >
              <UserPlus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="p-3">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('messaging.searchMessages')}
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
        </div>

        <Tabs defaultValue="chats" value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="grid grid-cols-2 mx-3">
            <TabsTrigger value="chats">{t('messaging.messages')}</TabsTrigger>
            <TabsTrigger value="contacts">{t('messaging.contacts')}</TabsTrigger>
          </TabsList>
          
          <TabsContent value="chats" className="flex-1 px-0 py-0">
            <ScrollArea className="h-[calc(100vh-14rem)]">
              {isLoadingChannels ? (
                <div className="flex justify-center items-center p-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : channels.length === 0 ? (
                <div className="text-center p-4 text-muted-foreground text-sm">
                  <p>{t('messaging.noConversations')}</p>
                  <Button 
                    variant="link" 
                    onClick={() => setShowUserSearch(true)}
                    className="mt-2"
                  >
                    {t('messaging.startConversation')}
                  </Button>
                </div>
              ) : (
                <div className="space-y-1">
                  {channels.map((channel) => (
                    <div
                      key={channel.id}
                      className={cn(
                        "flex items-start p-3 hover:bg-accent/50 cursor-pointer",
                        activeChannel === channel.id && "bg-accent"
                      )}
                      onClick={() => setActiveChannel(channel.id)}
                    >
                      <Avatar className="h-10 w-10 mr-3 flex-shrink-0">
                        {channel.type === 'direct' && channel.otherMembers?.[0]?.profileImageUrl && (
                          <AvatarImage src={channel.otherMembers[0].profileImageUrl} />
                        )}
                        <AvatarFallback>
                          {channel.type === 'direct'
                            ? getUserInitials(channel.otherMembers?.[0]?.fullName || '')
                            : channel.name?.substring(0, 2) || 'GC'}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm truncate">
                            {getChannelDisplayName(channel)}
                          </p>
                          {channel.lastMessageAt && (
                            <span className="text-xs text-muted-foreground">
                              {formatTimestamp(channel.lastMessageAt)}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-between mt-1">
                          {channel.lastMessage ? (
                            <p className="text-xs text-muted-foreground truncate max-w-[80%]">
                              {channel.lastMessage.isDeleted 
                                ? t('messaging.messageDeleted')
                                : channel.lastMessage.content}
                            </p>
                          ) : (
                            <p className="text-xs text-muted-foreground italic">
                              {t('messaging.noMessages')}
                            </p>
                          )}
                          
                          {channel.unreadCount > 0 && (
                            <Badge variant="default" className="text-xs">
                              {channel.unreadCount}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
          
          <TabsContent value="contacts" className="flex-1 px-0 py-0">
            <div className="h-[calc(100vh-14rem)]">
              <div className="p-4 text-center">
                <Button 
                  onClick={() => setShowUserSearch(true)}
                  className="w-full"
                >
                  <Search className="mr-2 h-4 w-4" />
                  {t('messaging.findUsers')}
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full">
        {activeChannel && activeChannelData ? (
          <>
            {/* Chat Header */}
            <div className="p-3 border-b border-border flex justify-between items-center">
              <div className="flex items-center">
                <Avatar className="h-9 w-9 mr-3">
                  {activeChannelData.type === 'direct' && activeChannelData.otherMembers?.[0]?.profileImageUrl && (
                    <AvatarImage src={activeChannelData.otherMembers[0].profileImageUrl} />
                  )}
                  <AvatarFallback>
                    {activeChannelData.type === 'direct'
                      ? getUserInitials(activeChannelData.otherMembers?.[0]?.fullName || '')
                      : activeChannelData.name?.substring(0, 2) || 'GC'}
                  </AvatarFallback>
                </Avatar>
                
                <div>
                  <h2 className="font-semibold">{getChannelDisplayName(activeChannelData)}</h2>
                  <p className="text-xs text-muted-foreground">
                    {activeChannelData.type === 'direct' 
                      ? t('messaging.directMessage')
                      : `${activeChannelData.otherMembers?.length + 1} ${t('messaging.members')}`}
                  </p>
                </div>
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>
                    {t('messaging.viewProfile')}
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    {t('messaging.muteNotifications')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            
            {/* Messages Area */}
            <ScrollArea className="flex-1 p-4 h-full">
              {isLoadingMessages ? (
                <div className="flex justify-center items-center h-full">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                  <MessageCircle className="h-12 w-12 text-muted-foreground mb-3" />
                  <h3 className="font-semibold text-lg">{t('messaging.noMessages')}</h3>
                  <p className="text-muted-foreground mt-1">
                    {t('messaging.typeMessage')}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((message) => {
                    const isCurrentUser = message.senderId === user?.id;
                    return (
                      <div 
                        key={message.id}
                        className={cn(
                          "flex",
                          isCurrentUser ? "justify-end" : "justify-start"
                        )}
                      >
                        <div className="flex max-w-[70%]">
                          {!isCurrentUser && (
                            <Avatar className="h-8 w-8 mr-2 mt-1">
                              {message.sender?.profileImageUrl ? (
                                <AvatarImage src={message.sender.profileImageUrl} />
                              ) : null}
                              <AvatarFallback>
                                {getUserInitials(message.sender?.fullName || '')}
                              </AvatarFallback>
                            </Avatar>
                          )}
                          
                          <div>
                            {!isCurrentUser && (
                              <p className="text-xs font-medium mb-1">
                                {message.sender?.fullName || 'Unknown User'}
                              </p>
                            )}
                            
                            <div className={cn(
                              "rounded-lg p-3 relative group",
                              isCurrentUser 
                                ? "bg-primary text-primary-foreground" 
                                : "bg-accent",
                              message.isDeleted && "bg-muted text-muted-foreground italic"
                            )}>
                              {message.isDeleted ? (
                                <p className="text-sm">{t('messaging.messageDeleted')}</p>
                              ) : (
                                <p className="text-sm">{message.content}</p>
                              )}
                              
                              {isCurrentUser && !message.isDeleted && (
                                <div className="absolute right-0 top-0 opacity-0 group-hover:opacity-100 transition-opacity -mt-8">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7"
                                    onClick={() => deleteMessage(message.id)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                  </Button>
                                </div>
                              )}
                            </div>
                            
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatTimestamp(message.sentAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messageEndRef} />
                </div>
              )}
            </ScrollArea>
            
            {/* Message Input */}
            <div className="p-3 border-t border-border">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input
                  placeholder={t('messaging.typeMessage')}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1"
                />
                <Button 
                  type="submit" 
                  disabled={!newMessage.trim()}
                >
                  <Send className="h-4 w-4 mr-2" />
                  {t('messaging.send')}
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full p-6 text-center">
            <MessageCircle className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-semibold mb-2">{t('messaging.welcomeTitle')}</h2>
            <p className="text-muted-foreground mb-6 max-w-md">
              {t('messaging.welcomeMessage')}
            </p>
            <div className="flex gap-3">
              <Button 
                onClick={() => setShowUserSearch(true)}
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                {t('messaging.newChat')}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowCreateGroup(true)}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                {t('messaging.newGroup')}
              </Button>
            </div>
          </div>
        )}
      </div>
      
      {/* User Search Dialog */}
      <Dialog open={showUserSearch} onOpenChange={setShowUserSearch}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('messaging.newChat')}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('messaging.searchUsers')}
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            
            <Button 
              variant="secondary" 
              className="w-full" 
              onClick={handleSearch} 
              disabled={!searchTerm.trim() || isSearching}
            >
              {isSearching ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              {t('messaging.searchUsers')}
            </Button>
            
            {searchResults.length > 0 && (
              <ScrollArea className="h-[250px] border rounded-md">
                <div className="p-1">
                  {searchResults.map((user) => (
                    <div 
                      key={user.id}
                      className="flex items-center p-2 hover:bg-accent rounded-md cursor-pointer"
                      onClick={() => handleStartDirectMessage(user.id)}
                    >
                      <Avatar className="h-8 w-8 mr-2">
                        {user.profileImageUrl && (
                          <AvatarImage src={user.profileImageUrl} />
                        )}
                        <AvatarFallback>
                          {getUserInitials(user.fullName || user.username || '')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{user.fullName || user.username}</p>
                        {user.email && (
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
          
          <DialogFooter className="sm:justify-start">
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                {t('common.cancel')}
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Create Group Dialog */}
      <Dialog open={showCreateGroup} onOpenChange={setShowCreateGroup}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('messaging.createGroup')}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Input
                placeholder="Group Name"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <p className="text-sm font-medium">{t('messaging.addMember')}</p>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('messaging.searchUsers')}
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              
              <Button 
                variant="secondary" 
                className="w-full" 
                onClick={handleSearch} 
                disabled={!searchTerm.trim() || isSearching}
              >
                {isSearching ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Search className="h-4 w-4 mr-2" />
                )}
                {t('messaging.searchUsers')}
              </Button>
            </div>
            
            {selectedUsers.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Selected Users:</p>
                <div className="flex flex-wrap gap-2">
                  {selectedUsers.map((selectedId) => {
                    const selectedUser = searchResults.find(u => u.id === selectedId);
                    if (!selectedUser) return null;
                    
                    return (
                      <Badge key={selectedId} variant="secondary" className="flex items-center gap-1">
                        {selectedUser.fullName || selectedUser.username}
                        <X
                          className="h-3 w-3 cursor-pointer"
                          onClick={() => setSelectedUsers(prev => prev.filter(id => id !== selectedId))}
                        />
                      </Badge>
                    );
                  })}
                </div>
              </div>
            )}
            
            {searchResults.length > 0 && (
              <ScrollArea className="h-[150px] border rounded-md">
                <div className="p-1">
                  {searchResults.map((user) => {
                    const isSelected = selectedUsers.includes(user.id);
                    return (
                      <div 
                        key={user.id}
                        className={cn(
                          "flex items-center p-2 hover:bg-accent rounded-md cursor-pointer",
                          isSelected && "bg-accent/50"
                        )}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedUsers(prev => prev.filter(id => id !== user.id));
                          } else {
                            setSelectedUsers(prev => [...prev, user.id]);
                          }
                        }}
                      >
                        <Avatar className="h-8 w-8 mr-2">
                          {user.profileImageUrl && (
                            <AvatarImage src={user.profileImageUrl} />
                          )}
                          <AvatarFallback>
                            {getUserInitials(user.fullName || user.username || '')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{user.fullName || user.username}</p>
                          {user.email && (
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                          )}
                        </div>
                        {isSelected && (
                          <div className="h-4 w-4 rounded-full bg-primary flex items-center justify-center">
                            <X className="h-2.5 w-2.5 text-primary-foreground" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </div>
          
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => {
                setShowCreateGroup(false);
                setNewGroupName("");
                setSelectedUsers([]);
                setSearchTerm("");
                setSearchResults([]);
              }}
            >
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleCreateGroup}
              disabled={!newGroupName.trim() || selectedUsers.length === 0}
            >
              {t('messaging.createGroup')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MessagingLayout;