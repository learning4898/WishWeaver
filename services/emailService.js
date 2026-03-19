const { sendEmail } = require("../utils/sendEmail");

function escapeHtml(input) {
  return String(input)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function buildEventEmailTemplate({ title, message, imageUrl }) {
  const safeTitle = escapeHtml(title);
  const safeMessage = escapeHtml(message).replaceAll("\n", "<br/>");

  // Use a table-based layout for best email-client compatibility.
  const imageSection = imageUrl
    ? `
      <tr>
        <td align="center" style="padding: 0 40px 26px;">
          <img
            src="${imageUrl}"
            alt="${safeTitle}"
            width="520"
            style="display:block; width:100%; max-width:520px; height:auto; border-radius:14px; border:1px solid #eee;"
          />
        </td>
      </tr>
    `
    : "";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>

<body style="margin:0; padding:0; background-color:#f2f2f2; font-family:Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px;">
    <tr>
      <td align="center">

        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:12px; overflow:hidden; border:1px solid #ececf3;">

          <tr>
            <td style="background: linear-gradient(135deg, #b4c6fc, #fbc2eb); text-align:center; padding:40px 20px; color:#333;">
              <h1 style="margin:0; font-size:28px; font-weight:bold;">
                Celebrating special moments!
              </h1>
              <p style="margin:12px 0 0; font-size:16px; color:#444;">
                ${safeTitle}
              </p>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding:20px;">
              <table width="80%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #fdfbfb, #ebedee); border-radius:20px; box-shadow:0 4px 10px rgba(0,0,0,0.08); text-align:center;">
                <tr>
                  <td style="padding:22px;">
                    <h2 style="margin:0; font-size:20px; letter-spacing:2px; color:#555;">
                      CELEBRATE
                    </h2>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:26px 40px 10px; color:#333; font-size:16px; line-height:1.65;">
              <p style="margin:0 0 14px;">Hi,</p>
              <p style="margin:0 0 14px;">${safeMessage}</p>
              <p style="margin:0;">
                Wishing you joy, happiness, and memorable moments ahead.
                May this occasion bring a smile to your face and fill your day with positivity!
              </p>
            </td>
          </tr>

          ${imageSection}

          <tr>
            <td>
              <hr style="border:none; border-top:1px solid #eee; margin:0 40px;" />
            </td>
          </tr>

          <tr>
            <td style="padding:18px 20px; text-align:center; font-size:13px; color:#888;">
              <p style="margin:5px 0;">Sent using <strong>AutoWish</strong></p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendEventEmail({ to, event }) {
  const html = buildEventEmailTemplate({
    title: event.title,
    message: event.message,
    imageUrl: event.imageUrl
  });

  const subject = `AutoWish: ${event.title}`;
  return sendEmail({ to, subject, html });
}

module.exports = { sendEventEmail, buildEventEmailTemplate };

