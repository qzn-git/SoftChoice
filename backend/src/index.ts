import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes';
import { initDatabase } from './config/initDB';
import { initSoftwareData } from './config/initSoftware';
import { initDatabaseConnection } from './config/database';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api', routes);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'SoftChoice Backend API is running', timestamp: new Date().toISOString() });
});

async function startServer() {
  try {
    await initDatabaseConnection();
    await initDatabase();
    await initSoftwareData();
    console.log('数据库初始化完成');

    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
    process.exit(1);
  }
}

startServer();