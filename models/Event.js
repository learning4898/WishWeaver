const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    receiverEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },
    // Stored as a Date; scheduler matches only day+month (recurring yearly)
    eventDate: { type: Date, required: true },
    imageUrl: { type: String, default: "" },
    // Used to prevent duplicate emails when the job is triggered multiple times.
    lastSentYear: { type: Number, default: null },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model("Event", eventSchema);

