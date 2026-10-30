import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { connectDB } from './config/db.js';
import { isDynamoDB, isDualWrite } from './config/dbBackend.js';
import problemRepo from './repositories/problemRepo.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (isDynamoDB()) {
      console.log('[CPRecal API] Backend: AWS DynamoDB Local (Primary)');
      await problemRepo.initCatalog();
      console.log('[CPRecal API] DynamoDB problem catalog initialized');

      if (isDualWrite()) {
        console.log('[CPRecal API] Dual-write enabled: Connecting to MongoDB (Standby)...');
        await connectDB();
        console.log('[CPRecal API] MongoDB standby connected for shadow sync');
      }
    } else {
      // Connect to MongoDB
      await connectDB();
      if (isDualWrite()) {
        console.log('[CPRecal API] Dual-write enabled: Initializing DynamoDB (Shadow)...');
        await problemRepo.initCatalog();
        console.log('[CPRecal API] DynamoDB shadow catalog initialized');
      }
    }

    app.listen(PORT, () => {
      console.log(`[CPRecal API] Server running on http://localhost:${PORT}`);
      console.log(`[CPRecal API] Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('[CPRecal API] Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
