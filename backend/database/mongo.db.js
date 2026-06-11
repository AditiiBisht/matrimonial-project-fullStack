import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectToDb = async () => {
  try {
    await mongoose.connect(process.env.MONGO);
    console.log("✅ Connected to the database");
  } catch (error) {
    console.error("❌ Error while connecting to the database:", error);
    process.exit(1); //ye koi bhi process immidiately stop kr dega
  }
};

export default connectToDb;