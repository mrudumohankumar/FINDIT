/**
 * Socket.IO handler for real-time notifications and messaging.
 */

let ioInstance = null;

const initSockets = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    const userId = socket.handshake.query.userId;
    if (userId) {
      socket.join(`user:${userId}`);
    }

    socket.on('join_conversation', (conversationId) => {
      if (conversationId) socket.join(`conv:${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId) => {
      if (conversationId) socket.leave(`conv:${conversationId}`);
    });

    socket.on('disconnect', () => {
      // noop
    });
  });
};

const notifyUser = (userId, payload) => {
  if (!ioInstance) return;
  ioInstance.to(`user:${userId}`).emit('notification', payload);
};

const notifyConversation = (conversationId, payload) => {
  if (!ioInstance) return;
  ioInstance.to(`conv:${conversationId}`).emit('new_message', payload);
};

module.exports = { initSockets, notifyUser, notifyConversation };
