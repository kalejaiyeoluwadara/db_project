// controllers/reservationController.js
const db = require("../db");

// Get all reservations
exports.getAllReservations = (req, res) => {
  const query = `
    SELECT r.*, g.name as guest_name, g.email as guest_email, g.phone as guest_phone,
           rm.room_number, rm.room_type, rm.price_per_night
    FROM Reservation r
    JOIN Guest g ON r.guest_id = g.guest_id
    JOIN Room rm ON r.room_id = rm.room_id
    ORDER BY r.created_at DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Error fetching reservations:", err);
      return res.status(500).json({ error: "Failed to fetch reservations" });
    }
    res.json(results);
  });
};

// Get reservation by ID
exports.getReservationById = (req, res) => {
  const { id } = req.params;
  const query = `
    SELECT r.*, g.name as guest_name, g.email as guest_email, g.phone as guest_phone,
           rm.room_number, rm.room_type, rm.price_per_night
    FROM Reservation r
    JOIN Guest g ON r.guest_id = g.guest_id
    JOIN Room rm ON r.room_id = rm.room_id
    WHERE r.reservation_id = ?
  `;

  db.query(query, [id], (err, results) => {
    if (err) {
      console.error("Error fetching reservation:", err);
      return res.status(500).json({ error: "Failed to fetch reservation" });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: "Reservation not found" });
    }
    res.json(results[0]);
  });
};

// Get reservations by guest ID
exports.getReservationsByGuest = (req, res) => {
  const { guestId } = req.params;
  const query = `
    SELECT r.*, rm.room_number, rm.room_type, rm.price_per_night
    FROM Reservation r
    JOIN Room rm ON r.room_id = rm.room_id
    WHERE r.guest_id = ?
    ORDER BY r.check_in_date DESC
  `;

  db.query(query, [guestId], (err, results) => {
    if (err) {
      console.error("Error fetching guest reservations:", err);
      return res.status(500).json({ error: "Failed to fetch reservations" });
    }
    res.json(results);
  });
};

// Create new reservation
exports.createReservation = (req, res) => {
  const { guest_id, room_id, check_in_date, check_out_date, num_guests, special_requests } = req.body;

  if (!guest_id || !room_id || !check_in_date || !check_out_date || !num_guests) {
    return res.status(400).json({ error: "All required fields must be provided" });
  }

  // Check if room is available
  const checkAvailability = `
    SELECT * FROM Reservation
    WHERE room_id = ?
    AND status IN ('confirmed', 'checked_in')
    AND NOT (check_out_date <= ? OR check_in_date >= ?)
  `;

  db.query(checkAvailability, [room_id, check_in_date, check_out_date], (err, conflicts) => {
    if (err) {
      console.error("Error checking availability:", err);
      return res.status(500).json({ error: "Failed to check availability" });
    }

    if (conflicts.length > 0) {
      return res.status(400).json({ error: "Room is not available for selected dates" });
    }

    // Calculate total price
    db.query("SELECT price_per_night FROM Room WHERE room_id = ?", [room_id], (err, roomData) => {
      if (err || roomData.length === 0) {
        return res.status(500).json({ error: "Failed to fetch room details" });
      }

      const pricePerNight = roomData[0].price_per_night;
      const checkIn = new Date(check_in_date);
      const checkOut = new Date(check_out_date);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      const totalPrice = pricePerNight * nights;

      // Create reservation
      db.query(
        "INSERT INTO Reservation (guest_id, room_id, check_in_date, check_out_date, num_guests, total_price, special_requests, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed')",
        [guest_id, room_id, check_in_date, check_out_date, num_guests, totalPrice, special_requests || null],
        (err, result) => {
          if (err) {
            console.error("Error creating reservation:", err);
            return res.status(500).json({ error: "Failed to create reservation" });
          }
          res.status(201).json({
            message: "Reservation created successfully",
            reservation_id: result.insertId,
            total_price: totalPrice,
            nights: nights,
          });
        }
      );
    });
  });
};

// Update reservation
exports.updateReservation = (req, res) => {
  const { id } = req.params;
  const { check_in_date, check_out_date, num_guests, special_requests, status } = req.body;

  db.query(
    "UPDATE Reservation SET check_in_date = ?, check_out_date = ?, num_guests = ?, special_requests = ?, status = ? WHERE reservation_id = ?",
    [check_in_date, check_out_date, num_guests, special_requests, status, id],
    (err, result) => {
      if (err) {
        console.error("Error updating reservation:", err);
        return res.status(500).json({ error: "Failed to update reservation" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Reservation not found" });
      }
      res.json({ message: "Reservation updated successfully" });
    }
  );
};

// Cancel reservation
exports.cancelReservation = (req, res) => {
  const { id } = req.params;

  db.query(
    "UPDATE Reservation SET status = 'cancelled' WHERE reservation_id = ?",
    [id],
    (err, result) => {
      if (err) {
        console.error("Error cancelling reservation:", err);
        return res.status(500).json({ error: "Failed to cancel reservation" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Reservation not found" });
      }
      res.json({ message: "Reservation cancelled successfully" });
    }
  );
};

// Check-in
exports.checkIn = (req, res) => {
  const { id } = req.params;

  db.query(
    "UPDATE Reservation SET status = 'checked_in' WHERE reservation_id = ? AND status = 'confirmed'",
    [id],
    (err, result) => {
      if (err) {
        console.error("Error checking in:", err);
        return res.status(500).json({ error: "Failed to check in" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Reservation not found or already checked in" });
      }
      res.json({ message: "Checked in successfully" });
    }
  );
};

// Check-out
exports.checkOut = (req, res) => {
  const { id } = req.params;

  db.query(
    "UPDATE Reservation SET status = 'checked_out' WHERE reservation_id = ? AND status = 'checked_in'",
    [id],
    (err, result) => {
      if (err) {
        console.error("Error checking out:", err);
        return res.status(500).json({ error: "Failed to check out" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Reservation not found or not checked in" });
      }
      res.json({ message: "Checked out successfully" });
    }
  );
};



