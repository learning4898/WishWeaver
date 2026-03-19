// const mongoose = require("mongoose");

// async function connectDB() {
//   const uri = process.env.MONGO_URI;
//   if (!uri) {
//     throw new Error("MONGO_URI is required in environment variables");
//   }

//   mongoose.set("strictQuery", true);

//   await mongoose.connect(uri, {
//     autoIndex: process.env.NODE_ENV !== "production"
//   });

//   console.log("MongoDB connected");
// }

// module.exports = connectDB;

const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is required in environment variables");
  }

  mongoose.set("strictQuery", true);

  try {
    await mongoose.connect(uri, {
      autoIndex: process.env.NODE_ENV !== "production",
      // These two lines help in restrictive networks:
      serverSelectionTimeoutMS: 5000, 
      family: 4 // Force IPv4 (sometimes IPv6 causes DNS issues on local networks)
    });
    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    // Log the full error to see if it's a Timeout or Auth issue
    process.exit(1); 
  }
}

module.exports = connectDB;