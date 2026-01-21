import mongoose from "mongoose";

const userSchema = new mongoose.Schema({ 
    email : {
        type : String,
        required : true,
        unique : true,
    },
    password : {
        type : String,
        required : true,
    },
    confirmPassword : {
        type : String,
    },
    firstName : {
        type : String,
        required : true,   
    },
    lastName : {
        type : String,
        required : true,
    },
    role : {
        type : String,
        required : true,
        enum : ['admin', 'user', 'cinemamanager'],
        default : 'user',
    },
    isBlocked : {
        type : Boolean,
        default : false,    
    },
    isEmailVerified : {
        type : Boolean,
        default : false,    
    },
    preferredMovieCategories: {
        type: [String],
        default: [],
    },
});

const User = mongoose.model('User', userSchema);

export default User;