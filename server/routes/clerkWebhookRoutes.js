import express from "express";
import { clerkWebhooks } from "../controllers/clerkWebhooks.js";

const router = express.Router();

router.post("/", clerkWebhooks);

export default router;