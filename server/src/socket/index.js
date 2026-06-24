let activeSessions = {};

export function setupSocket(io) {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join-chat', (sessionId) => {
      socket.join(`chat:${sessionId}`);
      activeSessions[socket.id] = sessionId;
    });

    socket.on('send-message', async (data) => {
      const { sessionId, content, senderType } = data;
      const message = {
        senderId: socket.userId,
        senderType,
        content,
        timestamp: new Date(),
      };

      io.to(`chat:${sessionId}`).emit('new-message', message);
    });

    socket.on('typing', ({ sessionId, isTyping }) => {
      socket.to(`chat:${sessionId}`).emit('user-typing', { isTyping });
    });

    socket.on('end-chat', ({ sessionId, duration }) => {
      io.to(`chat:${sessionId}`).emit('chat-ended', { duration });
    });

    socket.on('disconnect', () => {
      delete activeSessions[socket.id];
      console.log('User disconnected:', socket.id);
    });
  });
}
