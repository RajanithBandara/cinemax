import User from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// Token 
export const verifyToken = (req, res, next) => {
    const authorizationHeader = req.headers['authorization'];
    if (!authorizationHeader) {
        return res.status(401).json({ error: "Hey what are you doing ?" });
    }

    const token = authorizationHeader.replace('Bearer ', '');
    jwt.verify(token, process.env.JWT_SECRET, (error, content) => {
        if (error || !content) {
            return res.status(401).json({ error: "Invalid token" });
        }
        req.user = content; 
        next();
    });
};

// Admin
export const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === "admin") {
        next();
    } else {
        return res.status(403).json({ error: "Access Denied. Admins Only!" });
    }
};

export async function RegisterUser(req, res) {
    try {
        const { email, password, confirmPassword, firstName, lastName, role } = req.body;
        if (password !== confirmPassword) return res.status(400).json({ error: "Passwords do not match" });
        
        const hashedPassword = bcrypt.hashSync(password, 10);       
        const user = new User({ email, password: hashedPassword, firstName, lastName, role: role || "user" });
        const savedUser = await user.save();

        // Generate token for auto-login after registration
        const payload = {
            id: savedUser._id,
            email: savedUser.email,
            role: savedUser.role,
            firstName: savedUser.firstName,
            lastName: savedUser.lastName
        };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "3h" });

        return res.status(201).json({
            message: "User created successfully",
            token,
            role: savedUser.role,
            user: {
                id: savedUser._id,
                email: savedUser.email,
                firstName: savedUser.firstName,
                lastName: savedUser.lastName,
                role: savedUser.role
            }
        });
    } catch (error) {
        return res.status(500).json({ error: "Failed to create user" });
    }
}

export async function loginUser(req, res) {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user) return res.status(404).json({ error: "User not found" });

        if (user.isBlocked) {
            return res.status(403).json({ error: "Your account has been blocked. Please contact support." });
        }

        const isPasswordCorrect = bcrypt.compareSync(password, user.password);
        
        if (isPasswordCorrect) {
            const payload = {
                id: user._id,
                email: user.email,
                role: user.role,
                firstName: user.firstName,
                lastName: user.lastName
            };
            const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "3h" });

            return res.status(200).json({ 
                message: "Logged in successfully", 
                token, 
                role: user.role,
                user: {
                    id: user._id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role
                }
            });
        }

        return res.status(401).json({ error: "Invalid password" });

    } catch (error) {
        console.error("Login Error:", error);
        return res.status(500).json({ error: "Login failed due to server error" });
    }
}

export async function getCinemaManagers(req, res) {
    try {
        const managers = await User.find({ role: "cinemamanager" }).select("-password");
        res.status(200).json(managers);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch managers" });
    }
}

export async function AddCinemaManager(req, res) {
    try {
        const { firstName, lastName, email, password, confirmPassword } = req.body;

        if (password !== confirmPassword) {
            return res.status(400).json({ error: "Passwords do not match!" });
        }
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "Email already in use!" });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);
        const user = new User({ 
            firstName, 
            lastName, 
            email, 
            password: hashedPassword, 
            role: "cinemamanager" 
        });

        await user.save();
        res.status(201).json({ message: "Cinema Manager added successfully!" });
    } catch (error) {
        console.error("Error:", error.message);
        res.status(500).json({ error: "Server error. Failed to add manager." });
    }
}

export async function getAllUsers(req, res) {
    try {
        const users = await User.find({ role: "user" }).select("-password");
        res.status(200).json(users);
    } catch (error) {
        console.error("Error fetching users:", error.message);
        res.status(500).json({ error: "Failed to fetch users list" });
    }
}

export async function toggleBlockUser(req, res) {
    try {
        const user = await User.findById(req.params.id);
        user.isBlocked = !user.isBlocked; 
        await user.save();
        res.status(200).json({ message: "Status updated successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed" });
    }
}

export async function getBlockedUsers(req, res) {
    try {
        const blockedUsers = await User.find({ role: "user", isBlocked: true }).select("-password");
        res.status(200).json(blockedUsers);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch blocked users" });
    }
}

export async function deleteUser(req, res) {
    try {
        const { id } = req.params;
        const user = await User.findByIdAndDelete(id);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        return res.status(200).json({ message: "User deleted successfully!" });
    } catch (error) {
        console.error("Delete Error:", error.message);
        return res.status(500).json({ error: "Server error during deletion" });
    }
}

