const Event = require("../models/Event");
const { sendEventEmail } = require("./emailService");

/**
 * Runs the daily job logic:
 * - Select events matching today's day+month
 * - Send email only if `lastSentYear !== currentYear`
 * - Update `lastSentYear` after successful send
 *
 * IMPORTANT: Scheduler on Render may not run reliably; this function can be
 * triggered by an external controller as well.
 */
async function runDailyEventJob() {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const todayDay = now.getUTCDate(); // 1..31
  const todayMonth = now.getUTCMonth() + 1; // 1..12

  // Optimized query: match only today's month/day (UTC) to reduce scanning.
  const events = await Event.find({
    $expr: {
      $and: [
        {
          $eq: [
            { $dayOfMonth: { date: "$eventDate", timezone: "UTC" } },
            todayDay
          ]
        },
        {
          $eq: [
            { $month: { date: "$eventDate", timezone: "UTC" } },
            todayMonth
          ]
        }
      ]
    }
  });

  let sent = 0;
  for (const event of events) {
    // Prevent duplicate sends (including repeated external triggers).
    if (event.lastSentYear === currentYear) continue;

    try {
      await sendEventEmail({ to: event.receiverEmail, event });
      await Event.updateOne(
        { _id: event._id },
        { $set: { lastSentYear: currentYear } }
      );
      sent += 1;
    } catch (err) {
      // Don't crash job; continue processing other events.
      console.error("Failed to send event email", {
        eventId: event._id?.toString?.(),
        receiverEmail: event.receiverEmail,
        error: err?.message || String(err)
      });
    }
  }

  const processed = events.length;
  console.log(
    `[cronService] processed=${processed} sent=${sent} year=${currentYear} date=${now.toISOString()}`
  );

  return { processed, sent };
}

module.exports = { runDailyEventJob };

