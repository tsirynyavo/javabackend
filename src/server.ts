import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import employesRouter from './routes/employes';

dotenv.config();

const app: Application = express();

app.use(cors());
app.use(express.json());

app.use('/api/employes', employesRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Serveur lancé sur le port ${PORT}`);
});