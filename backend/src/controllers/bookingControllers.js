// src/controllers/bookingControllers.js
import booking_models from "../models/bookingModels.js";

const booking_controllers = {
  add: async (req, res) => {
    try {
      const {
        bookId, passengerName, username, from, to,
        travelDate, departureTime, passengers, totalAmount, bookedAt,
      } = req.body;

      if (!bookId || !passengerName || !from || !to || !travelDate) {
        return res.status(400).json({ message: "Missing required booking fields." });
      }

      const result = await booking_models.addBooking({
        bookId, passengerName, username, from, to,
        travelDate, departureTime, passengers, totalAmount,
        bookedAt: bookedAt || new Date().toISOString(),
      });

      if (result.affectedRows === 1) {
        return res.status(201).json({ message: "Booking saved!", bookId });
      }

      throw new Error("Failed to save booking.");
    } catch (error) {
      res.status(500).json({ message: `Error: ${error.message}` });
    }
  },

  getAll: async (_req, res) => {
    try {
      const result = await booking_models.getAllBookings();
      res.status(200).json({ data: result });
    } catch (error) {
      res.status(500).json({ message: `Error: ${error.message}` });
    }
  },

  getByUser: async (req, res) => {
    try {
      const { username } = req.params;
      const result = await booking_models.getBookingsByUsername(username);
      res.status(200).json({ data: result });
    } catch (error) {
      res.status(500).json({ message: `Error: ${error.message}` });
    }
  },

  remove: async (req, res) => {
    try {
      const { bookId } = req.params;
      const result = await booking_models.deleteBooking(bookId);
      if (result.affectedRows === 1) {
        return res.status(200).json({ message: "Booking deleted." });
      }
      res.status(404).json({ message: "Booking not found." });
    } catch (error) {
      res.status(500).json({ message: `Error: ${error.message}` });
    }
  },
};

export default booking_controllers;