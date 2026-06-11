import React, { useState, useEffect } from 'react';
import { FaBell, FaTimes, FaCheck, FaTrash, FaEnvelope, FaShoppingBag, FaHeart, FaStethoscope, FaShieldAlt } from 'react-icons/fa';
import api from '../../services/api';
import './NotificationBell.css';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const { data } = await api.get('/notifications/unread');
      setUnreadCount(data.unread || 0);
    } catch {}
  };

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {}
    setLoading(false);
  };

  const toggleDropdown = () => {
    if (!isOpen) fetchNotifications();
    setIsOpen(!isOpen);
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: 1 } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch {}
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch {}
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(notifications.filter(n => n.id !== id));
    } catch {}
  };

  const getIcon = (type) => {
    switch (type) {
      case 'message': return <FaEnvelope />;
      case 'order': return <FaShoppingBag />;
      case 'favorite': return <FaHeart />;
      case 'consultation': return <FaStethoscope />;
      case 'insurance': return <FaShieldAlt />;
      case 'claim': return <FaShieldAlt />;
      default: return <FaBell />;
    }
  };

  const formatTime = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="notification-bell-container">
      <button className="notification-bell-btn" onClick={toggleDropdown}>
        <FaBell />
        {unreadCount > 0 && <span className="notification-count">{unreadCount > 99 ? '99+' : unreadCount}</span>}
      </button>

      {isOpen && (
        <>
          <div className="notification-backdrop" onClick={() => setIsOpen(false)} />
          <div className="notification-dropdown">
            <div className="notification-dropdown-header">
              <h4>Notifications</h4>
              {unreadCount > 0 && (
                <button className="mark-all-btn" onClick={markAllAsRead}>Mark all read</button>
              )}
            </div>

            <div className="notification-list">
              {loading ? (
                <div className="notification-loading"><div className="spinner" /></div>
              ) : notifications.length === 0 ? (
                <div className="notification-empty">
                  <FaBell size={24} />
                  <p>No notifications</p>
                </div>
              ) : (
                notifications.map(notif => (
                  <div key={notif.id} className={`notification-item ${!notif.is_read ? 'unread' : ''}`}>
                    <div className={`notif-icon notif-${notif.type}`}>
                      {getIcon(notif.type)}
                    </div>
                    <div className="notif-content">
                      <strong>{notif.title}</strong>
                      <p>{notif.message}</p>
                      <span className="notif-time">{formatTime(notif.created_at)}</span>
                    </div>
                    <div className="notif-actions">
                      {!notif.is_read && (
                        <button onClick={() => markAsRead(notif.id)} title="Mark as read"><FaCheck /></button>
                      )}
                      <button onClick={() => deleteNotification(notif.id)} title="Delete"><FaTrash /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
