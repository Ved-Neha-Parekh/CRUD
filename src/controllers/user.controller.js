import User from "../model/user.model.js";
import bcrypt from "bcryptjs";

const userController = {
    // 1. Create User
    async createUser(req, res) {
        try {
            const { name, email, password, role } = req.body;
            if (!name || !email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Name, email, and password are required."
                });
            }

            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: "Email is already registered."
                });
            }

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=03a9f4,00bcd4,009688`;

            const newUser = new User({
                name,
                email,
                password: hashedPassword,
                avatar: avatarUrl,
                role: role || "user"
            });

            await newUser.save();

            return res.status(201).json({
                success: true,
                message: "User created successfully!",
                user: {
                    id: newUser._id,
                    name: newUser.name,
                    email: newUser.email,
                    avatar: newUser.avatar,
                    role: newUser.role,
                    createdAt: newUser.createdAt
                }
            });
        } catch (error) {
            console.error("Create user error:", error);
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message
            });
        }
    },

    // 2. Get All Users
    async getUsers(req, res) {
        try {
            const users = await User.find().select("-password");
            return res.status(200).json({
                success: true,
                count: users.length,
                users
            });
        } catch (error) {
            console.error("Get users error:", error);
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message
            });
        }
    },

    // 3. Get Single User by ID
    async getUserById(req, res) {
        try {
            const user = await User.findById(req.params.id).select("-password");
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found."
                });
            }
            return res.status(200).json({
                success: true,
                user
            });
        } catch (error) {
            console.error("Get user by ID error:", error);
            if (error.kind === "ObjectId") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid User ID format."
                });
            }
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message
            });
        }
    },

    // 4. Update User details
    async updateUser(req, res) {
        try {
            const { name, email, password, role, avatar } = req.body;
            const userId = req.params.id;

            // Find the user first
            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found."
                });
            }

            // If updating email, check uniqueness
            if (email && email !== user.email) {
                const existingUser = await User.findOne({ email });
                if (existingUser) {
                    return res.status(400).json({
                        success: false,
                        message: "Email is already in use by another user."
                    });
                }
                user.email = email;
            }

            // Update other fields
            if (name) {
                user.name = name;
                if (!avatar) {
                    user.avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=03a9f4,00bcd4,009688`;
                }
            }
            if (avatar) user.avatar = avatar;
            if (role) user.role = role;

            // If password is being updated, hash it
            if (password) {
                if (password.length < 6) {
                    return res.status(400).json({
                        success: false,
                        message: "Password must be at least 6 characters long."
                    });
                }
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(password, salt);
            }

            await user.save();

            return res.status(200).json({
                success: true,
                message: "User updated successfully!",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    avatar: user.avatar,
                    role: user.role,
                    updatedAt: user.updatedAt
                }
            });
        } catch (error) {
            console.error("Update user error:", error);
            if (error.kind === "ObjectId") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid User ID format."
                });
            }
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message
            });
        }
    },

    // 5. Delete User
    async deleteUser(req, res) {
        try {
            const user = await User.findByIdAndDelete(req.params.id);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found."
                });
            }
            return res.status(200).json({
                success: true,
                message: "User deleted successfully!"
            });
        } catch (error) {
            console.error("Delete user error:", error);
            if (error.kind === "ObjectId") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid User ID format."
                });
            }
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message
            });
        }
    }
};

export default userController;
