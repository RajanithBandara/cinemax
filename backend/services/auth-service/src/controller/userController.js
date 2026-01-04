import User from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export async function RegisterUser(req, res) {
    try {
        const data = req.body;
        const hashedPassword = bcrypt.hashSync(data.password, 10);
        
        const user = new User({
            email: data.email,
            password: hashedPassword,
            confirmPassword: hashedPassword,
            firstName: data.firstName,
            lastName: data.lastName,
            role: data.role
        });

        await user.save();
        res.status(200).json({ message: "User created successfully" });

    } catch (error) {
        console.error("Error detected:", error.message);

        if (error.code === 11000) {
            res.status(400).json({ error: "Email or username already exists" });
        } else {
            res.status(500).json({ error: "Failed to create user, Check again" });
        }
    }
}


export async function loginUser(req, res) {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: email });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const isPasswordCorrect = bcrypt.compareSync(password, user.password);

        if (isPasswordCorrect) {
            const payload = {
                id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                isEmailVerified: user.isEmailVerified
            };

            const token = jwt.sign(payload, "grp44", { expiresIn: "1h" });

            return res.status(200).json({
                message: "User logged in successfully",
                token: token
            });
        } else {

            return res.status(401).json({ error: "Invalid password" });
        }

    } catch (error) {
        console.error("Login Error:", error.message);
        
        return res.status(500).json({ 
            error: "Failed to login user, Check again" 
        });
    }
}
