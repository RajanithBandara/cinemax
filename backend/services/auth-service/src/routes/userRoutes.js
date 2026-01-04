import express from 'express';
import { AddCinemaManager, loginUser, RegisterUser} from '../controller/userController.js';

const userRouter = express.Router();

const protect = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ error: "Access denied. Token required." });
    }
    next();
};

userRouter.post('/', RegisterUser);
userRouter.post('/login', loginUser);
userRouter.post('/addmanager', protect, AddCinemaManager);

export default userRouter;