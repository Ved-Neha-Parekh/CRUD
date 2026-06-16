import mongoose from "mongoose";
import env from "./env_config.js";

if (!env.MONGODB_URI) {
        console.error("DB connection error: MONGODB_URI is not provided.");
        process.exit(1);
    }

const connectDb = async () => {
    try {
        await mongoose.connect(env.MONGODB_URI);
        console.log("DB connected sucessfully...")
    } catch (error) {
        console.error( `DB connection error: ${error.message}.`);
        process.exit(1)
    }

}

export default connectDb;