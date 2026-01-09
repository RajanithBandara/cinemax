import express from 'express';
import { 
    AddCinemaManager, getCinemaManagers, 
    loginUser, RegisterUser, isAdmin, verifyToken, 
    getAllUsers,
    toggleBlockUser,
    getBlockedUsers,
    deleteUser
} from '../controller/userController.js';

const userRouter = express.Router();

userRouter.post('/register', RegisterUser);
userRouter.post('/login', loginUser);

// Admin Protected Routes
userRouter.post('/addmanager', AddCinemaManager);

userRouter.get('/managers', verifyToken, isAdmin, getCinemaManagers);
userRouter.get('/all-users', verifyToken, isAdmin, getAllUsers);
userRouter.get('/blocked-users', verifyToken, isAdmin, getBlockedUsers);

userRouter.put('/block/:id', verifyToken, isAdmin, toggleBlockUser);

userRouter.delete('/:id', verifyToken, isAdmin, deleteUser);


export default userRouter;