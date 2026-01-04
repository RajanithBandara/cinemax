import User from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";



export async function RegisterUser(req, res) {
    try {
        const { email, password, confirmPassword, firstName, lastName, role } = req.body;
        if (password !== confirmPassword) {
            return res.status(400).json({ error: "Passwords do not match" });
        }
        const hashedPassword = bcrypt.hashSync(password, 10);       
        const user = new User({
            email,
            password: hashedPassword,
            firstName,
            lastName,
            role: role || "user"
        });
        await user.save();
        return res.status(201).json({ message: "User created successfully" });
    } catch (error) {
        console.error("Error detected:", error.message);
        if (error.code === 11000) {
            return res.status(400).json({ error: "Email already exists" });
        }         
        return res.status(500).json({ error: "Failed to create user, Check again" });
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
                token: token,
                role: user.role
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


export async function AddCinemaManager(req, res) {
    if (req.user.role !== "admin") {
        return res.status(401).json({ error: "Unauthorized. Please Login as Admin" });
    }
    try {
        const { firstName, lastName, email, password, confirmPassword, role } = req.body;
        if (password !== confirmPassword) {
            return res.status(400).json({ error: "Passwords do not match" });
        }
        const hashedPassword = bcrypt.hashSync(password, 10);
        const user = new User({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            role: role || "cinemamanager"
        });
        await user.save();
        return res.status(201).json({ message: "Cinema Manager added successfully!" });
    } catch (error) {
        console.error("Error detected:", error.message);
        if (error.code === 11000) {
            return res.status(400).json({ error: "Email already exists" });
        }
        return res.status(500).json({ error: "Server error, check again later" });
    }
}