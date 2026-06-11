const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User ${socket.userId} connected`);

    // Join user's personal room
    socket.join(`user:${socket.userId}`);

    // Update user online status
    db.query('UPDATE users SET is_online = 1 WHERE id = $1', [socket.userId]).catch(() => {});

    // Send message
    socket.on('send_message', async (data) => {
      try {
        const { receiverId, content, mediaUrl } = data;
        const result = await db.query(
          `INSERT INTO messages (sender_id, receiver_id, content, media_url) VALUES ($1, $2, $3, $4) RETURNING *`,
          [socket.userId, receiverId, content, mediaUrl || null]
        );
        const message = result.rows[0];

        // Get sender info
        const sender = await db.query('SELECT first_name, last_name, avatar_url FROM users WHERE id = $1', [socket.userId]);
        message.sender = sender.rows[0];

        // Emit to both sender and receiver
        io.to(`user:${socket.userId}`).emit('new_message', message);
        io.to(`user:${receiverId}`).emit('new_message', message);

        // Create notification for receiver
        const notifResult = await db.query(
          `INSERT INTO notifications (user_id, type, title, message, data) VALUES ($1, 'message', 'New Message', $2, $3)`,
          [receiverId, `${sender.rows[0].first_name}: ${content.substring(0, 50)}`, JSON.stringify({ senderId: socket.userId })]
        );
        io.to(`user:${receiverId}`).emit('notification', notifResult.rows[0]);
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Mark messages as read
    socket.on('mark_read', async (data) => {
      try {
        const { senderId } = data;
        await db.query('UPDATE messages SET is_read = 1 WHERE sender_id = $1 AND receiver_id = $2', [senderId, socket.userId]);
        io.to(`user:${senderId}`).emit('messages_read', { readerId: socket.userId });
      } catch (err) {}
    });

    // Typing indicator
    socket.on('typing', (data) => {
      io.to(`user:${data.receiverId}`).emit('user_typing', { userId: socket.userId, isTyping: data.isTyping });
    });

    // Video call events
    socket.on('call_user', (data) => {
      io.to(`user:${data.receiverId}`).emit('incoming_call', {
        callerId: socket.userId,
        callerName: data.callerName,
        consultationId: data.consultationId
      });
    });

    socket.on('call_accepted', (data) => {
      io.to(`user:${data.callerId}`).emit('call_accepted', { receiverId: socket.userId });
    });

    socket.on('call_rejected', (data) => {
      io.to(`user:${data.callerId}`).emit('call_rejected', { receiverId: socket.userId });
    });

    socket.on('call_ended', (data) => {
      io.to(`user:${data.receiverId}`).emit('call_ended', { userId: socket.userId });
    });

    socket.on('disconnect', () => {
      console.log(`User ${socket.userId} disconnected`);
      db.query('UPDATE users SET is_online = 0 WHERE id = $1', [socket.userId]).catch(() => {});
    });
  });

  return io;
};

const getIO = () => io;

module.exports = { initSocket, getIO };
