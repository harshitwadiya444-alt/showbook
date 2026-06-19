import express from "express";
import {
  getFavorites,
  getUserBookings,
  updateFavorite,
  syncUser,
} from "../controllers/userController.js";

const userRouter = express.Router();

userRouter.get("/sync", syncUser);

userRouter.get("/bookings", getUserBookings);
userRouter.post("/update-favorite", updateFavorite);
userRouter.get("/favorites", getFavorites);

export default userRouter;