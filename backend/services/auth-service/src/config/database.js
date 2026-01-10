import mongoose from 'mongoose';

export const connectDB = () => {
    mongoose.connect(process.env.MONGO_URI).then(
        () => {
            console.log('Connected to MongoDB No Problem');
        }).catch((error) => {
            console.log(error);
        }
    )
    
}
