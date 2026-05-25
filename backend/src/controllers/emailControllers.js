// src/controllers/emailController.js
// Stub controller — replace the sendConfirmation body with your
// actual email logic (e.g. nodemailer) when ready.

const email_controllers = {
    sendConfirmation: async (req, res) => {
        try {
            const { to, passengerName, bookId, from, to: destination, travelDate, departureTime, totalAmount } = req.body;

            if (!to || !passengerName || !bookId) {
                return res.status(400).json({ message: "Missing required email fields." });
            }

            // TODO: plug in nodemailer or any email provider here
            // Example:
            // await transporter.sendMail({ from: "noreply@innbus.com", to, subject: "Booking Confirmed", ... });

            console.log(`[Email] Confirmation would be sent to ${to} for booking ${bookId}`);

            return res.status(200).json({ message: "Email sent successfully." });
        } catch (error) {
            res.status(500).json({ message: `Email error: ${error.message}` });
        }
    },
};

export default email_controllers;