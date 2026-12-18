import http from 'http';
import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';
import { initSocket } from './utils/socket.js';
import { seedDatabase } from './utils/seedData.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
initSocket(server);

connectDB()
  .then(async () => {
    await seedDatabase();
    server.listen(PORT, () => {
      console.log(
        `SmartQ server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
      );
    });
  })
  .catch((err) => {
    console.error(`Database connection failed: ${err.message}`);
    process.exit(1);
  });
