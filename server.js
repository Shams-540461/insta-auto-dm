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
    console.log("Webhook verified");
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

app.post("/webhook", async (req, res) => {
  res.sendStatus(200);

  try {
    console.log("Webhook Event:", JSON.stringify(req.body, null, 2));

    const entries = req.body.entry || [];

    for (const entry of entries) {
      const messaging = entry.messaging || [];

      for (const event of messaging) {
        const senderId = event.sender?.id;
        const text = event.message?.text;

        if (!senderId || !text) continue;

        const replyText = getAutoReply(text);
        await sendInstagramMessage(senderId, replyText);
      }
    }
  } catch (error) {
    console.error("Webhook processing error:", error.response?.data || error.message);
  }
});

function getAutoReply(text) {
  const msg = text.toLowerCase();

  if (msg.includes("price") || msg.includes("rate")) {
    return "Thanks for your message! Please share your requirement, and our team will send pricing shortly.";
  }

  if (msg.includes("hi") || msg.includes("hello") || msg.includes("salam")) {
    return "Assalamu Alaikum! Welcome to SSS AI. How can we help you today?";
  }

  return "Thanks for contacting SSS AI. Our team will reply soon.";
}

async function sendInstagramMessage(recipientId, message) {
  if (!IG_ACCESS_TOKEN) {
    console.error("IG_ACCESS_TOKEN is missing");
    return;
  }

  const url = "https://graph.instagram.com/v21.0/me/messages";

  await axios.post(
    url,
    {
      recipient: { id: recipientId },
      message: { text: message },
    },
    {
      params: {
        access_token: IG_ACCESS_TOKEN,
      },
    }
  );

  console.log("Reply sent to:", recipientId);
}

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});