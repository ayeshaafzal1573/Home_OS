import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { logger } from './utils/logger';
import { errorHandler } from './middlewares/errorHandler';

// Import routes
import authRoutes from './routes/auth.routes';
import householdRoutes from './routes/household.routes';
import expenseRoutes from './routes/expense.routes';
import billRoutes from './routes/bill.routes';
import groceryRoutes from './routes/grocery.routes';
import taskRoutes from './routes/task.routes';
import dashboardRoutes from './routes/dashboard.routes';
import notificationRoutes from './routes/notification.routes';

const app = express();

// Security and utility middlewares
app.use(helmet());
app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true,
}));

if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// Register routes
app.use('/auth', authRoutes);
app.use('/household', householdRoutes);
app.use('/expenses', expenseRoutes);
app.use('/bills', billRoutes);
app.use('/groceries', groceryRoutes);
app.use('/tasks', taskRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/notifications', notificationRoutes);

// Fallback 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handling middleware
app.use(errorHandler);

const PORT = env.PORT || '5000';

async function startServer() {
  try {
    // Verify database connection
    await prisma.$connect();
    logger.info('🔌 Database connection established successfully.');

    app.listen(PORT, () => {
      logger.info(`🚀 Server running in ${env.NODE_ENV} mode on port ${PORT}`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server due to database connection error:', error);
    process.exit(1);
  }
}

// Handle termination signals gracefully
process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received. Closing HTTP server and Prisma client.');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT signal received. Closing HTTP server and Prisma client.');
  await prisma.$disconnect();
  process.exit(0);
});

startServer();
