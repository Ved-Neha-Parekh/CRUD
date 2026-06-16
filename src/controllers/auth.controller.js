import User from "../model/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import env from "../config/env_config.js";

const authController = {
    test(req,res) {
    res.send("Hii..");
    },

    async signUp(req, res) {
        try {
            const { name, email, password, role } = req.body;

            // 1. Validation
            if (!name || !email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "All fields (name, email, password) are required."
                });
            }

            // 2. Check existing user
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: "Email is already registered."
                });
            }

            // 3. Password strength check
            if (password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: "Password must be at least 6 characters long."
                });
            }

            // 4. Extraordinary additions: Initials-based avatar & time-of-day personalized greeting
            const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=03a9f4,00bcd4,009688`;
            
            const currentHour = new Date().getHours();
            let greeting = "Welcome";
            if (currentHour < 12) greeting = "Good morning";
            else if (currentHour < 18) greeting = "Good afternoon";
            else greeting = "Good evening";
            
            const welcomeMessage = `${greeting}, ${name}! Thank you for signing up.`;

            // 5. Password Hashing
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            // 6. Create & Save User
            const user = new User({
                name,
                email,
                password: hashedPassword,
                avatar: avatarUrl,
                role: role || "user"
            });

            await user.save();

            // 7. Generate JWT Token
            const token = jwt.sign(
                { id: user._id, role: user.role },
                env.JWT_SECRET || "secret_key",
                { expiresIn: "1d" }
            );

            // 8. Return response
            return res.status(201).json({
                success: true,
                message: "User registered successfully!",
                welcomeMessage,
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    avatar: user.avatar,
                    role: user.role,
                    createdAt: user.createdAt
                }
            });

        } catch (error) {
            console.error("Signup error:", error);
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message
            });
        }
    },
    async login(req, res) {
        try {
            const { email, password } = req.body;

            // 1. Validation
            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Email and password are required."
                });
            }

            // 2. Find user
            const user = await User.findOne({ email });
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid credentials."
                });
            }

            // 3. Verify password
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid credentials."
                });
            }

            // 4. Extraordinary addition: Personalized time-of-day greeting on login
            const currentHour = new Date().getHours();
            let greeting = "Welcome back";
            if (currentHour < 12) greeting = "Good morning";
            else if (currentHour < 18) greeting = "Good afternoon";
            else greeting = "Good evening";

            const welcomeMessage = `${greeting}, ${user.name}! Hope you have a wonderful session.`;

            // 5. Generate JWT Token
            const token = jwt.sign(
                { id: user._id, role: user.role },
                env.JWT_SECRET || "secret_key",
                { expiresIn: "1d" }
            );

            // 6. Return response
            return res.status(200).json({
                success: true,
                message: "Login successful!",
                welcomeMessage,
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    avatar: user.avatar,
                    role: user.role,
                    createdAt: user.createdAt
                }
            });

        } catch (error) {
            console.error("Login error:", error);
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: error.message
            });
        }
    }
}

export default authController;