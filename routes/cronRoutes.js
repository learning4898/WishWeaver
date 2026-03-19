const express = require("express");
const { sendEmails } = require("../controllers/cronController");

const router = express.Router();

router.get("/send-emails", sendEmails);

module.exports = router;

