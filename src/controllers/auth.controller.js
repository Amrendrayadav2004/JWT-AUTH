import userModel from "../models/user.model.js";
import sessionModel from "../models/session.model.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import config from "../config/config.js";

 export async function register(req, res) {

    const {username, email, password} = req.body;
   
    const isAlreadyRegistered = await userModel.findOne({
        $or: [
            {username},
            {email}
        ]
    })

    if(isAlreadyRegistered){
        return res.status(409).json({
            message: "User already registered"
        })
    }
    const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");

    const user = await userModel.create({
        username,
        email,
        password: hashedPassword,
    });

    const newRefreshToken = jwt.sign(
        {id: user._id},
        config.JWT_SECRET,
        {expiresIn: "7d"}
    );
    const refreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex");
    const session = await sessionModel.create({
        userId: user._id,
        refreshToken: refreshTokenHash,
        ip: req.ip,
        userAgent: req.headers["user-agent"],
    });

    const accessToken = jwt.sign(
        { id: user._id, sessionId: session._id },
        config.JWT_SECRET,
        { expiresIn: "15m" }
    );
    res.cookie("refreshToken", newRefreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.status(201).json({
        message: "User registered successfully",
        user: {
            username: user.username,
            email: user.email,
            _id: user._id
        },
        accessToken,
       
    });
}
export async function getMe(req, res) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ message: "No token provided" });
        }

        const token = authHeader.split(" ")[1];
        if(!token){
            return res.status(401).json({ message: "No token provided" });
        }
        const decoded = jwt.verify(token, config.JWT_SECRET);
        console.log(decoded)
     
        const user = await userModel.findById(decoded.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            message: "User retrieved successfully",
            user
        });
    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
}
export async function getRefreshToken(req, res) {
    try {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
            return res.status(401).json({ message: "No token provided" });
        }
        const decoded = jwt.verify(refreshToken, config.JWT_SECRET);
        const user = await userModel.findById(decoded.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const accessToken = jwt.sign(
            {id: user._id},
            config.JWT_SECRET,
            {expiresIn: "15m"}
        );
        return res.status(200).json({
            message: "Token refreshed successfully",
            accessToken,
        });
    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
}

    