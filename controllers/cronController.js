const { runDailyEventJob } = require("../services/cronService");

// Secret-protected endpoint so external schedulers can trigger the job safely.
exports.sendEmails = async (req, res, next) => {
  try {
    const provided = req.headers["x-cron-secret"];
    const expected = process.env.CRON_SECRET;

    if (!expected || typeof expected !== "string") {
      return res.status(500).json({ message: "Server misconfigured (CRON_SECRET missing)" });
    }

    if (!provided || provided !== expected) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const { processed, sent } = await runDailyEventJob();
    return res.status(200).json({ success: true, processed, sent });
  } catch (err) {
    return next(err);
  }
};

