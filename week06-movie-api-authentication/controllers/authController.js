import bcrypt from "bcrypt";
import { findUserByEmail, createUser } from "../models/userModel.js";
import jwt from "jsonwebtoken"; 



export const register = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }

        const existingUser = await findUserByEmail(email);
        if (existingUser) {
            return res.status(409).json({ error: "Email is already registered" }); // 409 冲突
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const newUser = await createUser({
            email,
            password_hash: passwordHash,
            role: 'user'
        });

        res.status(201).json(newUser);

    } catch (error) {
        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }

        const user = await findUserByEmail(email);
        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" }); 
        }

        const passwordMatches = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatches) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const payload = {
            id: user.id,
            email: user.email,
            role: user.role
        };

        const token = jwt.sign(
            payload, 
            process.env.JWT_SECRET, 
            { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
        );

        res.json({ token }); 

    } catch (error) {
        next(error);
    }
};