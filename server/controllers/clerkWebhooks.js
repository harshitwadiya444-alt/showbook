import { Webhook } from "svix";
import { inngest } from "../inngest/index.js";

export const clerkWebhooks = async (req, res) => {
  try {
    const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

    const payload = JSON.stringify(req.body);

    const headers = {
      "svix-id": req.headers["svix-id"],
      "svix-timestamp": req.headers["svix-timestamp"],
      "svix-signature": req.headers["svix-signature"],
    };

    const evt = wh.verify(payload, headers);

    await inngest.send({
      name: `clerk/${evt.type}`,
      data: evt.data,
    });

    return res.status(200).json({
      success: true,
      message: "Webhook received",
    });
  } catch (error) {
    console.log("CLERK WEBHOOK ERROR:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};