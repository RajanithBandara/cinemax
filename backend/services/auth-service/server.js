import cors from 'cors';
import express from 'express';
import userRouter from './src/routes/userRoutes.js';
import jwt from 'jsonwebtoken';
import { connectDB } from './src/config/database.js';
import dotenv from 'dotenv';
dotenv.config();


connectDB();
const app = express();
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  const authorizationHeader = req.headers['authorization'];
  if (authorizationHeader != null) {
    const token = authorizationHeader.replace('Bearer ', '');
    jwt.verify(token, process.env.JWT_SECRET, (error, content) => {
      if (error || content == null) {
        return res.status(401).json({ error: "Invalid token" });
      } else {
        req.user = content; 
        next();
      }
    });
  } else {
    next(); 
  }
});

app.use('/users', userRouter);

const Port = process.env.PORT;

app.listen(Port, () => {
  console.log(`Server is running on port ${Port}`);
});

export default app;