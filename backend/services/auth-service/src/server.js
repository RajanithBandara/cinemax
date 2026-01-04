import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import userRouter from './routes/userRoutes.js';
import jwt from 'jsonwebtoken';

mongoose.connect('mongodb+srv://authadmin:authadmin@cluster0.kjgtwn5.mongodb.net/?appName=Cluster0').then(
  () => {
    console.log('Connected to MongoDB No Problem');
  }).catch((error) => {
    console.log(error);
  }
)

const app = express();
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  const authorizationHeader = req.headers['authorization'];
  if (authorizationHeader != null) {
    const token = authorizationHeader.replace('Bearer ', '');
    jwt.verify(token, "grp44", (error, content) => {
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

app.listen(5000, () => {
  console.log('Server is running on port 5000');
});

export default app;