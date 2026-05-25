// src/models/bookingModels.js
import database from "../configs/database.js";

const booking_models = {
  addBooking: (data) => {
    const query = `
      INSERT INTO bookings 
        (bookId, passengerName, username, from_location, to_location, travelDate, departureTime, passengers, totalAmount, status, bookedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?)
    `;
    const values = [
      data.bookId,
      data.passengerName,
      data.username,
      data.from,
      data.to,
      data.travelDate,
      data.departureTime,
      data.passengers,
      data.totalAmount,
      data.bookedAt,
    ];
    return new Promise((resolve, reject) => {
      database.query(query, values, (error, result) => {
        if (error) reject(error);
        else resolve(result);
      });
    });
  },

  getAllBookings: () => {
    return new Promise((resolve, reject) => {
      database.query("SELECT * FROM bookings ORDER BY bookedAt DESC", (error, result) => {
        if (error) reject(error);
        else resolve(result);
      });
    });
  },

  getBookingsByUsername: (username) => {
    return new Promise((resolve, reject) => {
      database.query(
        "SELECT * FROM bookings WHERE username = ? ORDER BY bookedAt DESC",
        [username],
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
    });
  },

  deleteBooking: (bookId) => {
    return new Promise((resolve, reject) => {
      database.query("DELETE FROM bookings WHERE bookId = ?", [bookId], (error, result) => {
        if (error) reject(error);
        else resolve(result);
      });
    });
  },
};

export default booking_models;