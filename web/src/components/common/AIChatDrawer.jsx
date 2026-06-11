import React, { useState, useRef, useEffect } from 'react';
import { FaRobot, FaTimes, FaPaperPlane, FaImage, FaDog, FaCat } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './AIChatDrawer.css';

const QUICK_SYMPTOMS = {
  dog: ['vomiting', 'diarrhea', 'not eating', 'coughing', 'limping', 'itching', 'fever', 'skin infection'],
  cat: ['vomiting', 'not eating', 'sneezing', 'diarrhea', 'lethargy', 'not using litter box', 'skin infection']
};

export default function AIChatDrawer({ isOpen, onClose }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I'm PetSphere AI, your veterinary health assistant. I can help you understand your pet's symptoms, check if foods are safe, and provide general health guidance.\n\nHow can I help you today?",
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [petSpecies, setPetSpecies] = useState('dog');
  const [petName, setPetName] = useState('');
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text, imageUrl = null) => {
    if (!text.trim() && !imageUrl) return;

    const userMsg = { role: 'user', content: text, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: text,
        petSpecies,
        petName: petName || 'My pet',
        conversationHistory: messages.slice(-10),
        imageUrl
      });

      const aiMsg = {
        role: 'assistant',
        content: data.response,
        urgencyLevel: data.urgencyLevel,
        timestamp: data.timestamp
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        isError: true,
        timestamp: new Date().toISOString()
      }]);
    }
    setLoading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleQuickSymptom = (symptom) => {
    sendMessage(`My ${petSpecies} has ${symptom}`);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const imageUrl = reader.result;
      sendMessage('Please analyze this food/product image for pet safety.', imageUrl);
    };
    reader.readAsDataURL(file);
  };

  const formatMessage = (content) => {
    return content.split('\n').map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return <strong key={i}>{line.replace(/\*\*/g, '')}</strong>;
      }
      if (line.startsWith('• ') || line.startsWith('- ')) {
        return <li key={i}>{line.replace(/^[•\-]\s*/, '')}</li>;
      }
      return <span key={i}>{line}<br /></span>;
    });
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="chat-overlay" onClick={onClose} />
      <div className="chat-drawer">
        <div className="chat-header">
          <div className="chat-header-info">
            <FaRobot className="chat-bot-icon" />
            <div>
              <h3>PetSphere AI</h3>
              <span className="chat-status">Veterinary Health Assistant</span>
            </div>
          </div>
          <button className="chat-close" onClick={onClose}><FaTimes /></button>
        </div>

        <div className="chat-settings">
          <div className="pet-selector">
            <button className={`species-btn ${petSpecies === 'dog' ? 'active' : ''}`} onClick={() => setPetSpecies('dog')}>
              <FaDog /> Dog
            </button>
            <button className={`species-btn ${petSpecies === 'cat' ? 'active' : ''}`} onClick={() => setPetSpecies('cat')}>
              <FaCat /> Cat
            </button>
          </div>
          <input
            className="pet-name-input"
            placeholder="Pet's name (optional)"
            value={petName}
            onChange={e => setPetName(e.target.value)}
          />
        </div>

        <div className="chat-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-message ${msg.role}`}>
              {msg.role === 'assistant' && <FaRobot className="msg-avatar" />}
              <div className={`msg-bubble ${msg.role} ${msg.isError ? 'error' : ''} ${msg.urgencyLevel === 'high' ? 'urgent' : ''}`}>
                <div className="msg-content">{formatMessage(msg.content)}</div>
                {msg.urgencyLevel && msg.urgencyLevel !== 'unknown' && (
                  <span className={`urgency-tag urgency-${msg.urgencyLevel}`}>
                    {msg.urgencyLevel === 'high' ? 'EMERGENCY' : msg.urgencyLevel === 'medium' ? 'URGENT' : 'MONITOR'}
                  </span>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="chat-message assistant">
              <FaRobot className="msg-avatar" />
              <div className="msg-bubble assistant">
                <div className="typing-indicator"><span /><span /><span /></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="quick-symptoms">
          <span className="quick-label">Quick:</span>
          {(QUICK_SYMPTOMS[petSpecies] || QUICK_SYMPTOMS.dog).slice(0, 5).map(s => (
            <button key={s} className="quick-chip" onClick={() => handleQuickSymptom(s)}>{s}</button>
          ))}
        </div>

        <form className="chat-input-area" onSubmit={handleSubmit}>
          <button type="button" className="chat-action-btn" onClick={() => fileInputRef.current?.click()} title="Upload food image">
            <FaImage />
          </button>
          <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
          <input
            className="chat-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={`Describe your ${petSpecies}'s symptoms...`}
            disabled={loading}
          />
          <button type="submit" className="chat-send-btn" disabled={loading || !input.trim()}>
            <FaPaperPlane />
          </button>
        </form>
      </div>
    </>
  );
}
