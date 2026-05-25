// src/routes/routes.js
import express from "express";
import user_controllers from "../controllers/userControllers.js";
import booking_controllers from "../controllers/bookingControllers.js";

const router = express.Router();

/* ── User Routes ─────────────────────────────────────── */
router.post("/login",             user_controllers.login);
router.post("/add-user",          user_controllers.insert);
router.get("/users",              user_controllers.get);
router.put("/edit-user/:id",      user_controllers.edit);
router.delete("/delete-user/:id", user_controllers.delete);

/* ── Email Routes ────────────────────────────────────── */
// Wrapped in a try/catch so a missing emailController file
// doesn't crash the entire backend and kill all other routes.
try {
    const { default: email_controllers } = await import("../controllers/emailController.js");
    router.post("/send-confirmation", email_controllers.sendConfirmation);
    console.log("Email controller loaded.");
} catch (err) {
    console.warn("Email controller not found — /send-confirmation route disabled.", err.message);
}

/* ── Booking Routes ──────────────────────────────────── */
router.post("/bookings",                booking_controllers.add);
router.get("/bookings",                 booking_controllers.getAll);
router.get("/bookings/user/:username",  booking_controllers.getByUser);
router.delete("/bookings/:bookId",      booking_controllers.remove);

export default router;