require("dotenv").config();

const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const VERIFY_TOKEN = "shams_secret_token";
const IG_ACCESS_TOKEN = process.env.IG_ACCESS_TOKEN;

app.get("/", (req, res) => {
  res.send("Instagram Auto DM Server Running");
});

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

app.post("/webhook", async (req, res) => {
  res.sendStatus(200);

  try {
    console.log("Webhook Event:", JSON.stringify(req.body, null, 2));

    for (const entry of req.body.entry || []) {
      for (const event of entry.messaging || []) {
        const senderId = event.sender?.id;
        const text = event.message?.text;

        if (!senderId || !text) continue;

        await sendInstagramMessage(
          senderId,
          "Assalamu Alaikum! Welcome to SSS AI. How can we help you today?"
        );
      }
    }
  } catch (error) {
    console.error("Webhook Error:", error.response?.data || error.message);
  }
});

async function sendInstagramMessage(recipientId, message) {
  await axios.post(
    "https://graph.instagram.com/v21.0/me/messages",
    {
      recipient: { id: recipientId },
      message: { text: message },
    },
    {
      params: { access_token: IG_ACCESS_TOKEN },
    }
  );

  console.log("Auto reply sent to:", recipientId);
}

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});