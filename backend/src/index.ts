import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { errorHandler } from './api/middleware/error';
import { authRouter } from './api/routes/auth';
import { inventoryRouter } from './api/routes/inventory';
import { mealsRouter } from './api/routes/meals';
import { dietaryRouter } from './api/routes/dietary';
import { prisma } from './db/prisma';

export const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_URL
    : ['http://localhost:3000', 'http://172.24.0.1:3000'],
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/meals', mealsRouter);
app.use('/api/dietary', dietaryRouter);

app.use(errorHandler);

const PORT = process.env.PORT ?? 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const shutdown = async () => {
  console.log('Shutting down...');
  await prisma.$disconnect();
  server.close();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
