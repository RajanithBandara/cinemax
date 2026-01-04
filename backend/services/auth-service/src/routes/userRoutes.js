import express from 'express';
import { loginUser, RegisterUser} from '../controller/userController.js';

const userRouter = express.Router();

userRouter.post('/', RegisterUser);
userRouter.post('/login', loginUser);

export default userRouter;