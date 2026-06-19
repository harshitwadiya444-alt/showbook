import { Inngest } from "inngest";
import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import sendEmail from "../configs/nodeMailer.js";

// Create Inngest client
export const inngest = new Inngest({
  id: "movie-ticket-booking",
});

// Inngest Function to save user data to database from Clerk
const syncUserCreation = inngest.createFunction(
  { id: "sync-user-from-clerk" },
  { event: "clerk/user.created" },
  async ({ event }) => {
    const { id, first_name, last_name, email_addresses, image_url } =
      event.data;

    const userData = {
      _id: id,
      email: email_addresses?.[0]?.email_address || "",
      name: `${first_name || ""} ${last_name || ""}`.trim(),
      image: image_url,
    };

    await User.findByIdAndUpdate(id, userData, {
      upsert: true,
      new: true,
    });

    return {
      success: true,
      message: "User synced successfully.",
    };
  }
);

// Inngest Function to delete user from database
const syncUserDeletion = inngest.createFunction(
  { id: "delete-user-with-clerk" },
  { event: "clerk/user.deleted" },
  async ({ event }) => {
    const { id } = event.data;

    await User.findByIdAndDelete(id);

    return {
      success: true,
      message: "User deleted successfully.",
    };
  }
);

// Inngest Function to update user data in database
const syncUserUpdation = inngest.createFunction(
  { id: "update-user-from-clerk" },
  { event: "clerk/user.updated" },
  async ({ event }) => {
    const { id, first_name, last_name, email_addresses, image_url } =
      event.data;

    const userData = {
      _id: id,
      email: email_addresses?.[0]?.email_address || "",
      name: `${first_name || ""} ${last_name || ""}`.trim(),
      image: image_url,
    };

    await User.findByIdAndUpdate(id, userData, {
      upsert: true,
      new: true,
    });

    return {
      success: true,
      message: "User updated successfully.",
    };
  }
);

// Inngest Function to cancel unpaid booking and release seats
const releaseSeatsAndDeleteBooking = inngest.createFunction(
  { id: "release-seats-delete-booking" },
  { event: "app/checkpayment" },
  async ({ event, step }) => {
    const { bookingId } = event.data;

    // For testing, use "30s"
    // For final project, use "10m"
    await step.sleep("wait-for-payment", "10m");

    const booking = await step.run("get-booking", async () => {
      return await Booking.findById(bookingId);
    });

    if (!booking) {
      return {
        success: true,
        message: "Booking not found. Maybe already deleted.",
      };
    }

    if (booking.isPaid) {
      return {
        success: true,
        message: "Booking already paid. No need to release seats.",
      };
    }

    await step.run("release-seats", async () => {
      const show = await Show.findById(booking.show);

      if (!show) return;

      booking.bookedSeats.forEach((seat) => {
        delete show.occupiedSeats[seat];
      });

      show.markModified("occupiedSeats");
      await show.save();
    });

    await step.run("delete-unpaid-booking", async () => {
      await Booking.findByIdAndDelete(booking._id);
    });

    return {
      success: true,
      message: "Unpaid booking deleted and seats released.",
    };
  }
);

const sendBookingConfirmationEmail = inngest.createFunction(
  { id: "send-booking-confirmation-email" },
  { event: "app/show.booked" },
  async ({ event, step }) => {
    console.log("🔥 BOOKING EMAIL FUNCTION TRIGGERED");
    console.log("📌 Event Data:", event.data);

    const { bookingId } = event.data;

    const booking = await step.run("get-paid-booking", async () => {
      return await Booking.findById(bookingId)
        .populate({
          path: "show",
          populate: { path: "movie", model: "Movie" },
        })
        .populate("user");
    });

    console.log("📦 Booking Found:", !!booking);
    console.log("👤 User:", booking?.user);
    console.log("🎬 Show:", booking?.show);
    console.log("🎥 Movie:", booking?.show?.movie);

    if (!booking || !booking.user || !booking.show || !booking.show.movie) {
      console.log("❌ Booking details missing");
      return {
        success: false,
        message: "Booking details not found for email.",
      };
    }

    if (!booking.isPaid) {
      console.log("❌ Booking not paid");
      return {
        success: false,
        message: "Booking is not paid. Email skipped.",
      };
    }

    await step.run("send-confirmation-email", async () => {
      console.log("📧 About to send email...");
      console.log("📨 To:", booking.user.email);

      const result = await sendEmail({
        to: booking.user.email,
        subject: `Payment Confirmation: "${booking.show.movie.title}" booked!`,
        body: `<div style="font-family: Arial, sans-serif; line-height: 1.5;">
          <h2>Hi ${booking.user.name},</h2>
          <p>Your booking for <strong style="color: #F84565;">"${booking.show.movie.title}"</strong> is confirmed.</p>
          <p>
            <strong>Date:</strong> ${new Date(
              booking.show.showDateTime
            ).toLocaleDateString("en-IN")}<br />
            <strong>Time:</strong> ${new Date(
              booking.show.showDateTime
            ).toLocaleTimeString("en-IN")}
          </p>
          <p>Enjoy the show! 🍿</p>
          <p>Thanks for booking with us!<br />- ShowTime Team</p>
        </div>`,
      });

      console.log("✅ Email Result:", result);
    });

    console.log("🎉 Booking confirmation email flow completed");

    return {
      success: true,
      message: "Booking confirmation email sent.",
    };
  }
);

// Inngest Function to send reminders
const sendShowReminders = inngest.createFunction(
  { id: "send-show-reminders" },
  { cron: "0 */8 * * *" },
  async ({ step }) => {
    const now = new Date();
    const in8Hours = new Date(now.getTime() + 8 * 60 * 60 * 1000);
    const windowStart = new Date(in8Hours.getTime() - 10 * 60 * 1000);

    const reminderTasks = await step.run("prepare-reminder-tasks", async () => {
      const shows = await Show.find({
        showDateTime: {
          $gte: windowStart,
          $lte: in8Hours,
        },
      }).populate("movie");

      const tasks = [];

      for (const show of shows) {
        if (!show.movie || !show.occupiedSeats) continue;

        const userIds = [...new Set(Object.values(show.occupiedSeats))];

        if (userIds.length === 0) continue;

        const users = await User.find({
          _id: { $in: userIds },
        }).select("name email");

        for (const user of users) {
          tasks.push({
            userEmail: user.email,
            userName: user.name,
            movieTitle: show.movie.title,
            showTime: show.showDateTime,
          });
        }
      }

      return tasks;
    });

    if (reminderTasks.length === 0) {
      return {
        sent: 0,
        message: "No reminders to send.",
      };
    }

    const results = await step.run("send-all-reminders", async () => {
      return await Promise.allSettled(
        reminderTasks.map((task) =>
          sendEmail({
            to: task.userEmail,
            subject: `Reminder: Your movie "${task.movieTitle}" starts soon!`,
            body: `<div style="font-family: Arial, sans-serif; padding: 20px;">
              <h2>Hello ${task.userName},</h2>
              <p>This is a quick reminder that your movie:</p>
              <h3 style="color: #F84565;">"${task.movieTitle}"</h3>
              <p>
                is scheduled for <strong>${new Date(
                  task.showTime
                ).toLocaleDateString("en-IN")}</strong> at
                <strong>${new Date(task.showTime).toLocaleTimeString(
                  "en-IN"
                )}</strong>.
              </p>
              <p>It starts in approximately <strong>8 hours</strong>.</p>
              <br />
              <p>Enjoy the show! 🍿<br />- ShowTime Team</p>
            </div>`,
          })
        )
      );
    });

    const sent = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.length - sent;

    return {
      sent,
      failed,
      message: `Sent ${sent} reminder(s), ${failed} failed.`,
    };
  }
);

// Inngest Function to send notifications when a new show is added
const sendNewShowNotifications = inngest.createFunction(
  { id: "send-new-show-notifications" },
  { event: "app/show.added" },
  async ({ event, step }) => {
    const { movieTitle } = event.data;

    const users = await step.run("get-users", async () => {
      return await User.find({});
    });

    if (!users.length) {
      return {
        success: true,
        message: "No users found for notification.",
      };
    }

    const results = await step.run("send-new-show-emails", async () => {
      return await Promise.allSettled(
        users.map((user) =>
          sendEmail({
            to: user.email,
            subject: `🎬 New Show Added: ${movieTitle}`,
            body: `<div style="font-family: Arial, sans-serif; padding: 20px;">
              <h2>Hi ${user.name},</h2>
              <p>We've just added a new show:</p>
              <h3 style="color: #F84565;">"${movieTitle}"</h3>
              <p>Visit our website and book your seats.</p>
              <br />
              <p>Thanks,<br />ShowTime Team</p>
            </div>`,
          })
        )
      );
    });

    const sent = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.length - sent;

    return {
      sent,
      failed,
      message: `New show notifications sent: ${sent}, failed: ${failed}`,
    };
  }
);

export const functions = [
  syncUserCreation,
  syncUserDeletion,
  syncUserUpdation,
  releaseSeatsAndDeleteBooking,
  sendBookingConfirmationEmail,
  sendShowReminders,
  sendNewShowNotifications,
];