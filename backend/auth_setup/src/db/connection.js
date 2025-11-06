// db/connection.js
import mongoose from "mongoose";
import 'dotenv/config';

const DB_NAME = "codeclue"; // name of your database (used as fallback)

const connectDB = async () => {
  try {
    // Prefer explicit environment variable MONGO_URI. Accept lowercase fallback 'mongo_uri' if present.
    const mongoUri = process.env.MONGO_URI || process.env.mongo_uri || `mongodb://127.0.0.1:27017/${DB_NAME}`;

    const connectionInstance = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB connected successfully: ${connectionInstance.connection.host}`);
  } catch (error) {
    console.error("❌ Failed to connect to MongoDB:", error.message);
    // Exit to avoid running the app without a DB connection
    process.exit(1);
  }
};

export default connectDB;
