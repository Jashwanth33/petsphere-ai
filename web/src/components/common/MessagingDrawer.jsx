import React, { useState, useEffect, useRef } from 'react';
import { FaComments, FaTimes, FaPaperPlane, FaSearch, FaPhone, FaVideo } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './MessagingDrawer.css';

export default function MessagingDrawer({ isOpen, onClose, initialChatUserId = null }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && user) {
      fetchConversations();
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (initialChatUserId && isOpen) {
      loadChat(initialChatUserId);
    }
  }, [initialChatUserId, isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const { data } = await api.get('/messages/conversations');
      setConversations(data || []);
    } catch {}
  };

  const loadChat = async (userId) => {
    try {
      setActiveChat(userId);
      const { data } = await api.get(`/messages/${userId}`);
      setMessages(data || []);
      // Mark as read
      await api.get(`/messages/conversations`);
    } catch {}
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeChat) return;
    const content = input;
    setInput('');
    try {
      const { data } = await api.post('/messages', { receiverId: activeChat, content });
      setMessages(prev => [...prev, { ...data, sender_name: user.firstName, sender_id: user.id }]);
      fetchConversations();
    } catch {}
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const activeConversation = conversations.find(c => c.other_user_id === activeChat);
  const filteredConversations = searchQuery
    ? conversations.filter(c => `${c.first_name} ${c.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()))
    : conversations;

  if (!isOpen) return null;

  return (
    <>
      <div className="messaging-overlay" onClick={onClose} />
      <div className="messaging-drawer">
        <div className="messaging-header">
          <h3><FaComments /> Messages</h3>
          <button className="close-btn" onClick={onClose}><FaTimes /></button>
        </div>

        {!activeChat ? (
          <>
            <div className="messaging-search">
              <FaSearch />
              <input placeholder="Search conversations..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
            <div className="conversations-list">
              {filteredConversations.length === 0 ? (
                <div className="empty-conversations">
                  <FaComments size={32} />
                  <p>No conversations yet</p>
                  <span className="text-xs text-secondary">Start a chat from a listing or profile</span>
                </div>
              ) : (
                filteredConversations.map(conv => (
                  <div
                    key={conv.other_user_id}
                    className={`conversation-item ${conv.unread_count > 0 ? 'unread' : ''}`}
                    onClick={() => loadChat(conv.other_user_id)}
                  >
                    <div className="conv-avatar">
                      {conv.avatar_url ? <img src={conv.avatar_url} alt="" /> : conv.first_name?.[0]}
                    </div>
                    <div className="conv-info">
                      <div className="conv-header-row">
                        <strong>{conv.first_name} {conv.last_name}</strong>
                        <span className="conv-time">{conv.last_message_time ? formatTime(conv.last_message_time) : ''}</span>
                      </div>
                      <p className="conv-preview">{conv.last_message?.substring(0, 50)}{conv.last_message?.length > 50 ? '...' : ''}</p>
                    </div>
                    {conv.unread_count > 0 && <span className="unread-badge">{conv.unread_count}</span>}
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            <div className="chat-header">
              <button className="back-btn" onClick={() => setActiveChat(null)}>←</button>
              <div className="chat-user-info">
                <div className="conv-avatar sm">
                  {activeConversation?.avatar_url ? <img src={activeConversation.avatar_url} alt="" /> : activeConversation?.first_name?.[0]}
                </div>
                <strong>{activeConversation?.first_name} {activeConversation?.last_name}</strong>
              </div>
              <div className="chat-actions">
                <button className="chat-action-btn"><FaPhone /></button>
                <button className="chat-action-btn"><FaVideo /></button>
              </div>
            </div>

            <div className="messages-area">
              {messages.map((msg, i) => (
                <div key={i} className={`message-bubble ${msg.sender_id === user?.id ? 'sent' : 'received'}`}>
                  <p>{msg.content}</p>
                  <span className="msg-time">{formatTime(msg.created_at)}</span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <form className="message-input-area" onSubmit={sendMessage}>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Type a message..."
              />
              <button type="submit" disabled={!input.trim()}><FaPaperPlane /></button>
            </form>
          </>
        )}
      </div>
    </>
  );
}
