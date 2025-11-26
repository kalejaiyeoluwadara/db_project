// controllers/paymentController.js
const db = require("../db");

// Get all payments
exports.getAllPayments = (req, res) => {
  const query = `
    SELECT p.*, r.reservation_id, g.name as guest_name, rm.room_number
    FROM Payment p
    JOIN Reservation r ON p.reservation_id = r.reservation_id
    JOIN Guest g ON r.guest_id = g.guest_id
    JOIN Room rm ON r.room_id = rm.room_id
    ORDER BY p.payment_date DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Error fetching payments:", err);
      return res.status(500).json({ error: "Failed to fetch payments" });
    }
    res.json(results);
  });
};

// Get payment by ID
exports.getPaymentById = (req, res) => {
  const { id } = req.params;
  const query = `
    SELECT p.*, r.reservation_id, g.name as guest_name, rm.room_number
    FROM Payment p
    JOIN Reservation r ON p.reservation_id = r.reservation_id
    JOIN Guest g ON r.guest_id = g.guest_id
    JOIN Room rm ON r.room_id = rm.room_id
    WHERE p.payment_id = ?
  `;

  db.query(query, [id], (err, results) => {
    if (err) {
      console.error("Error fetching payment:", err);
      return res.status(500).json({ error: "Failed to fetch payment" });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: "Payment not found" });
    }
    res.json(results[0]);
  });
};

// Get payments by reservation
exports.getPaymentsByReservation = (req, res) => {
  const { reservationId } = req.params;

  db.query(
    "SELECT * FROM Payment WHERE reservation_id = ? ORDER BY payment_date DESC",
    [reservationId],
    (err, results) => {
      if (err) {
        console.error("Error fetching payments:", err);
        return res.status(500).json({ error: "Failed to fetch payments" });
      }
      res.json(results);
    }
  );
};

// Create payment
exports.createPayment = (req, res) => {
  const { reservation_id, amount, payment_method, transaction_id } = req.body;

  if (!reservation_id || !amount || !payment_method) {
    return res.status(400).json({ error: "Reservation ID, amount, and payment method are required" });
  }

  db.query(
    "INSERT INTO Payment (reservation_id, amount, payment_method, transaction_id, status) VALUES (?, ?, ?, ?, 'completed')",
    [reservation_id, amount, payment_method, transaction_id || null],
    (err, result) => {
      if (err) {
        console.error("Error creating payment:", err);
        return res.status(500).json({ error: "Failed to create payment" });
      }
      res.status(201).json({
        message: "Payment recorded successfully",
        payment_id: result.insertId,
      });
    }
  );
};

// Update payment status
exports.updatePaymentStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  db.query(
    "UPDATE Payment SET status = ? WHERE payment_id = ?",
    [status, id],
    (err, result) => {
      if (err) {
        console.error("Error updating payment:", err);
        return res.status(500).json({ error: "Failed to update payment" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.json({ message: "Payment status updated successfully" });
    }
  );
};



