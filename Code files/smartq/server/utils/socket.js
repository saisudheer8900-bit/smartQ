import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
    }
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (token) {
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET || 'fallback_secret_key'
        );
        const user = await User.findById(decoded.id).select('_id role hospitalId name');
        if (user) {
          socket.user = user;
        }
      }
    } catch {
      // Allow anonymous public queue board listeners
    }
    next();
  });

  io.on('connection', (socket) => {
    if (socket.user) {
      socket.join(`user:${socket.user._id}`);
      if (socket.user.hospitalId) {
        socket.join(`hospital:${socket.user.hospitalId}`);
      }
      if (socket.user.role === 'super_admin') {
        socket.join('super_admin');
      }
    }

    socket.on('join_hospital', (hospitalId) => {
      if (hospitalId) {
        socket.join(`hospital:${hospitalId}`);
      }
    });

    socket.on('leave_hospital', (hospitalId) => {
      if (hospitalId) {
        socket.leave(`hospital:${hospitalId}`);
      }
    });

    socket.on('join_queue', ({ hospitalId, departmentId }) => {
      if (hospitalId && departmentId) {
        socket.join(`queue:${hospitalId}:${departmentId}`);
      }
    });

    socket.on('leave_queue', ({ hospitalId, departmentId }) => {
      if (hospitalId && departmentId) {
        socket.leave(`queue:${hospitalId}:${departmentId}`);
      }
    });
  });

  return io;
};

export const getIO = () => io;
