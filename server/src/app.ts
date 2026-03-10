import express from 'express';
import cors from 'cors';
import todoRoutes from './routes/todo-routes.js';
import { errorHandler } from './middleware/error-handler.js';
import { config } from './config.js';

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', todoRoutes);

app.use(errorHandler);

export default app;
