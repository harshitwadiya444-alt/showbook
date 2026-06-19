import express from "express";
import {
  createBooking,
  getOccupiedSeats,
  verifyRazorpayPayment,
} from "../controllers/bookingController.js";

const bookingRouter = express.Router();

bookingRouter.post("/create", createBooking);
bookingRouter.post("/verify-payment", verifyRazorpayPayment);
bookingRouter.get("/seats/:showId", getOccupiedSeats);

export default bookingRouter;