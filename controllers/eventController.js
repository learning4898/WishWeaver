const mongoose = require("mongoose");
const Event = require("../models/Event");
const { uploadBufferToCloudinary } = require("../middleware/uploadMiddleware");
const { sendEventEmail } = require("../services/emailService");

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

exports.createEvent = async (req, res, next) => {
  try {
    const { title, message, receiverEmail, eventDate } = req.body;
    if (!title || !message || !receiverEmail || !eventDate) {
      return res
        .status(400)
        .json({ message: "title, message, receiverEmail, and eventDate are required" });
    }

    const date = new Date(eventDate);
    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({ message: "eventDate must be a valid date" });
    }

    const imageUrl = req.file ? await uploadBufferToCloudinary(req.file) : "";

    const event = await Event.create({
      title: title.trim(),
      message: message.trim(),
      receiverEmail: receiverEmail.toLowerCase().trim(),
      eventDate: date,
      imageUrl,
      userId: req.user.id
    });

    return res.status(201).json(event);
  } catch (err) {
    return next(err);
  }
};

exports.getEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json(events);
  } catch (err) {
    return next(err);
  }
};

exports.getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid event id" });
    }

    const event = await Event.findOne({ _id: id, userId: req.user.id });
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    return res.status(200).json(event);
  } catch (err) {
    return next(err);
  }
};

exports.updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid event id" });
    }

    const update = {};
    const { title, message, receiverEmail, eventDate } = req.body;

    if (title !== undefined) update.title = String(title).trim();
    if (message !== undefined) update.message = String(message).trim();
    if (receiverEmail !== undefined) update.receiverEmail = String(receiverEmail).toLowerCase().trim();
    if (eventDate !== undefined) {
      const date = new Date(eventDate);
      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({ message: "eventDate must be a valid date" });
      }
      update.eventDate = date;
    }
    if (req.file) update.imageUrl = await uploadBufferToCloudinary(req.file);

    const event = await Event.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { $set: update },
      { new: true }
    );

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    return res.status(200).json(event);
  } catch (err) {
    return next(err);
  }
};

exports.deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid event id" });
    }

    const deleted = await Event.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!deleted) {
      return res.status(404).json({ message: "Event not found" });
    }

    return res.status(200).json({ message: "Event deleted" });
  } catch (err) {
    return next(err);
  }
};

exports.sendTestEmailNow = async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === "production") {
      return res.status(403).json({ message: "Test email endpoint disabled in production" });
    }

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid event id" });
    }

    const event = await Event.findOne({ _id: id, userId: req.user.id });
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    await sendEventEmail({ to: event.receiverEmail, event });
    return res.status(200).json({ message: "Test email sent", eventId: event._id });
  } catch (err) {
    return next(err);
  }
};

