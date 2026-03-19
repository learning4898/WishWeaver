const cron = require("node-cron");
const { runDailyEventJob } = require("../services/cronService");

async function runDailyEventEmails() {
  // Backward compatible wrapper name (originally used by the cron scheduler).
  return runDailyEventJob();
}

function startScheduler() {
  // Runs daily at 09:00 in CRON_TZ (defaults to UTC if not set)
  const tz = process.env.CRON_TZ || "UTC";
  cron.schedule(
    "0 9 * * *",
    async () => {
      try {
        await runDailyEventEmails();
      } catch (err) {
        console.error("[scheduler] job failed:", err);
      }
    },
    { timezone: tz }
  );

  console.log(`[scheduler] started (09:00 daily, timezone=${tz})`);
}

module.exports = { startScheduler, runDailyEventEmails };

