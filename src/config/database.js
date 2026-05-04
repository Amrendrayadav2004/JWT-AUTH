import mongoose from "mongoose";
import config from "./config.js";
import dns from "node:dns/promises";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

async function connectDB() {
    await mongoose.connect(config.MONGO_URI);
    console.log("Database connected successfully");
}

export default connectDB;


