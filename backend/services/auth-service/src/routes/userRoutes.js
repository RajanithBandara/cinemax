import express from 'express';
import {
    AddCinemaManager, getCinemaManagers,
    loginUser, RegisterUser, isAdmin, verifyToken,
    getAllUsers,
    toggleBlockUser,
    getBlockedUsers,
    deleteUser,
    updatePreferredMovieCategories,
    changePassword,
    updateMyProfile, userCount
} from '../controller/userController.js';

const userRouter = express.Router();

userRouter.post('/register', RegisterUser);
userRouter.post('/login', loginUser);

// Admin Protected Routes
userRouter.post('/addmanager', AddCinemaManager);

userRouter.get('/managers', verifyToken, isAdmin, getCinemaManagers);
userRouter.get('/all-users', verifyToken, isAdmin, getAllUsers);
userRouter.get('/blocked-users', verifyToken, isAdmin, getBlockedUsers);
userRouter.get('/userscount', userCount)

userRouter.put('/block/:id', verifyToken, isAdmin, toggleBlockUser);

// User Profile
userRouter.put('/preferences', verifyToken, updatePreferredMovieCategories);
userRouter.put('/change-password', verifyToken, changePassword);
userRouter.put('/me', verifyToken, updateMyProfile);

userRouter.delete('/:id', verifyToken, isAdmin, deleteUser);


export default userRouter;