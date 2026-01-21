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

export async function updatePreferredMovieCategories(req, res) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized" });
        }

        const { preferredMovieCategories } = req.body;

        if (!Array.isArray(preferredMovieCategories)) {
            return res.status(400).json({ error: "preferredMovieCategories must be an array" });
        }

        const cleaned = preferredMovieCategories
            .map((x) => (typeof x === 'string' ? x.trim() : ''))
            .filter((x) => x.length > 0);

        // Must select exactly 3 categories
        const unique = Array.from(new Set(cleaned));
        if (unique.length !== 3) {
            return res.status(400).json({ error: "Please select exactly 3 preferred movie categories" });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { preferredMovieCategories: unique },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        return res.status(200).json({
            message: "Preferred movie categories updated",
            preferredMovieCategories: user.preferredMovieCategories,
        });
    } catch (error) {
        console.error("Update preferred categories error:", error);
        return res.status(500).json({ error: "Server error" });
    }
}

export async function changePassword(req, res) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized" });
        }

        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: "currentPassword and newPassword are required" });
        }

        if (typeof newPassword !== 'string' || newPassword.length < 6) {
            return res.status(400).json({ error: "New password must be at least 6 characters" });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const ok = bcrypt.compareSync(currentPassword, user.password);
        if (!ok) {
            return res.status(401).json({ error: "Current password is incorrect" });
        }

        const hashedPassword = bcrypt.hashSync(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        return res.status(200).json({ message: "Password updated successfully" });
    } catch (error) {
        console.error("Change password error:", error);
        return res.status(500).json({ error: "Server error" });
    }
}

export async function updateMyProfile(req, res) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized" });
        }

        const { firstName, lastName, email } = req.body;

        const updates = {};
        if (typeof firstName === 'string') updates.firstName = firstName.trim();
        if (typeof lastName === 'string') updates.lastName = lastName.trim();
        if (typeof email === 'string') updates.email = email.trim().toLowerCase();

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: "No valid fields to update" });
        }

        if (updates.email) {
            const existing = await User.findOne({ email: updates.email, _id: { $ne: userId } });
            if (existing) {
                return res.status(400).json({ error: "Email already in use!" });
            }
        }

        const user = await User.findByIdAndUpdate(userId, updates, { new: true }).select('-password');
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        return res.status(200).json({
            message: "Profile updated successfully",
            user: {
                id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                preferredMovieCategories: user.preferredMovieCategories,
            }
        });
    } catch (error) {
        console.error("Update profile error:", error);
        return res.status(500).json({ error: "Server error" });
    }
}

export async function userCount(req, res) {
    try {
        const count = await User.estimatedDocumentCount();
        res.status(200).json({ count });
    } catch (error) {
        console.error("Error fetching user count:", error);
        res.status(500).json({ error: "Failed to fetch user count" });
    }
}