import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../hooks/useApp';
import { UserRole } from '../types';
import { UserIcon, CloseIcon, InfoCircleIcon, CheckCircleIcon } from './Icons';

interface Message {
    id: string;
    content: string;
    senderId: string;
    senderName: string;
    senderRole: UserRole;
    timestamp: string;
    isRead: boolean;
    applicationId?: string;
}

interface Conversation {
    id: string;
    participantName: string;
    participantRole: UserRole;
    lastMessage: Message;
    unreadCount: number;
    applicationId?: string;
}

interface MessagingSystemProps {
    isOpen: boolean;
    onClose: () => void;
    applicationId?: string;
    recipientId?: string;
}

const MessageBubble: React.FC<{ message: Message; isOwnMessage: boolean }> = ({ message, isOwnMessage }) => {
    const { t } = useApp();
    
    return (
        <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-4`}>
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                isOwnMessage 
                    ? 'bg-iom-blue text-white' 
                    : 'bg-gray-200 text-gray-800'
            }`}>
                <div className="text-sm">
                    {message.content}
                </div>
                <div className={`text-xs mt-1 ${
                    isOwnMessage ? 'text-blue-100' : 'text-gray-500'
                }`}>
                    <span>{message.senderName}</span>
                    <span className="mx-1">•</span>
                    <span>{new Date(message.timestamp).toLocaleTimeString()}</span>
                    {isOwnMessage && (
                        <span className="ml-1">
                            {message.isRead ? (
                                <CheckCircleIcon className="w-3 h-3 inline" />
                            ) : (
                                <div className="w-3 h-3 bg-blue-300 rounded-full inline-block" />
                            )}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

const ConversationItem: React.FC<{ 
    conversation: Conversation; 
    isSelected: boolean; 
    onClick: () => void 
}> = ({ conversation, isSelected, onClick }) => {
    const { t } = useApp();
    
    return (
        <div 
            onClick={onClick}
            className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                isSelected ? 'bg-blue-50 border-l-4 border-l-iom-blue' : ''
            }`}
        >
            <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                    <UserIcon className="w-5 h-5 text-gray-600" />
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900 truncate">
                            {conversation.participantName}
                        </p>
                        <p className="text-xs text-gray-500">
                            {new Date(conversation.lastMessage.timestamp).toLocaleDateString()}
                        </p>
                    </div>
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500 truncate">
                            {conversation.lastMessage.content}
                        </p>
                        {conversation.unreadCount > 0 && (
                            <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                                {conversation.unreadCount}
                            </span>
                        )}
                    </div>
                    {conversation.applicationId && (
                        <p className="text-xs text-iom-blue">
                            {t('applicationId')}: {conversation.applicationId}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

const MessagingSystem: React.FC<MessagingSystemProps> = ({ 
    isOpen, 
    onClose, 
    applicationId, 
    recipientId 
}) => {
    const { t, user, addNotification } = useApp();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            fetchConversations();
        }
    }, [isOpen]);

    useEffect(() => {
        if (selectedConversation) {
            fetchMessages(selectedConversation);
        }
    }, [selectedConversation]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchConversations = async () => {
        setIsLoading(true);
        try {
            const { api } = await import('../services/api');
            const data = await api.getConversations();
            setConversations(data);
            
            // Auto-select conversation if applicationId is provided
            if (applicationId) {
                const conversation = data.find((c: Conversation) => c.applicationId === applicationId);
                if (conversation) {
                    setSelectedConversation(conversation.id);
                }
            }
        } catch (error) {
            console.error('Error fetching conversations:', error);
            addNotification(t('errorLoadingMessages'), 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchMessages = async (conversationId: string) => {
        try {
            const { api } = await import('../services/api');
            const data = await api.getMessages(conversationId);
            setMessages(data);
            
            // Mark messages as read
            if (user?.role !== UserRole.ADMIN) {
                // TODO: Mark messages as read in API
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
            addNotification(t('errorLoadingMessages'), 'error');
        }
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || !selectedConversation || isSending) return;

        setIsSending(true);
        try {
            const message: Message = {
                id: Date.now().toString(),
                content: newMessage.trim(),
                senderId: user?.id || 'current-user',
                senderName: user?.fullName || 'You',
                senderRole: user?.role || UserRole.APPLICANT,
                timestamp: new Date().toISOString(),
                isRead: false
            };

            // TODO: Replace with actual API call
            // await api.sendMessage(selectedConversation, message);
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 500));
            
            setMessages(prev => [...prev, message]);
            setNewMessage('');
            addNotification(t('messageSent'), 'success');
            
            // Update conversation list
            setConversations(prev => prev.map(conv => 
                conv.id === selectedConversation 
                    ? { ...conv, lastMessage: message, unreadCount: 0 }
                    : conv
            ));
        } catch (error) {
            console.error('Error sending message:', error);
            addNotification(t('errorSendingMessage'), 'error');
        } finally {
            setIsSending(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-75">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-[80vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                    <h2 className="text-lg font-semibold text-gray-900">
                        {t('messagingSystem')}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md"
                    >
                        <CloseIcon className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex flex-1 min-h-0">
                    {/* Conversations List */}
                    <div className="w-1/3 border-r bg-gray-50">
                        <div className="p-4 border-b bg-white">
                            <h3 className="font-medium text-gray-900">{t('conversations')}</h3>
                        </div>
                        <div className="overflow-y-auto h-full">
                            {isLoading ? (
                                <div className="flex justify-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-iom-blue"></div>
                                </div>
                            ) : conversations.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    <InfoCircleIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                    <p>{t('noConversations')}</p>
                                </div>
                            ) : (
                                conversations.map(conversation => (
                                    <ConversationItem
                                        key={conversation.id}
                                        conversation={conversation}
                                        isSelected={selectedConversation === conversation.id}
                                        onClick={() => setSelectedConversation(conversation.id)}
                                    />
                                ))
                            )}
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 flex flex-col">
                        {selectedConversation ? (
                            <>
                                {/* Messages */}
                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    {messages.map(message => (
                                        <MessageBubble
                                            key={message.id}
                                            message={message}
                                            isOwnMessage={message.senderId === user?.id}
                                        />
                                    ))}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Message Input */}
                                <div className="p-4 border-t bg-gray-50">
                                    <div className="flex space-x-2">
                                        <textarea
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            placeholder={t('typeMessage')}
                                            className="flex-1 p-2 border rounded-md resize-none focus:ring-2 focus:ring-iom-blue focus:border-transparent"
                                            rows={2}
                                        />
                                        <button
                                            onClick={sendMessage}
                                            disabled={!newMessage.trim() || isSending}
                                            className="px-4 py-2 bg-iom-blue text-white rounded-md hover:bg-iom-blue/90 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isSending ? t('sending') : t('send')}
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex items-center justify-center text-gray-500">
                                <div className="text-center">
                                    <InfoCircleIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                    <p>{t('selectConversation')}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MessagingSystem;