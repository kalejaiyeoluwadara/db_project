// controllers/roomController.js
const db = require("../db");

// Get all rooms
exports.getAllRooms = (req, res) => {
  const { status, type } = req.query;
  let query = "SELECT * FROM Room";
  let params = [];
  let conditions = [];

  if (status) {
    conditions.push("status = ?");
    params.push(status);
  }
  if (type) {
    conditions.push("room_type = ?");
    params.push(type);
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }
  query += " ORDER BY room_number";

  db.query(query, params, (err, results) => {
    if (err) {
      console.error("Error fetching rooms:", err);
      return res.status(500).json({ error: "Failed to fetch rooms" });
    }
    res.json(results);
  });
};

// Get room by ID
exports.getRoomById = (req, res) => {
  const { id } = req.params;
  db.query("SELECT * FROM Room WHERE room_id = ?", [id], (err, results) => {
    if (err) {
      console.error("Error fetching room:", err);
      return res.status(500).json({ error: "Failed to fetch room" });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: "Room not found" });
    }
    res.json(results[0]);
  });
};

// Create new room
exports.createRoom = (req, res) => {
  const { room_number, room_type, price_per_night, capacity, description } = req.body;

  if (!room_number || !room_type || !price_per_night || !capacity) {
    return res.status(400).json({ error: "Room number, type, price, and capacity are required" });
  }

  db.query(
    "INSERT INTO Room (room_number, room_type, price_per_night, capacity, description, status) VALUES (?, ?, ?, ?, ?, 'available')",
    [room_number, room_type, price_per_night, capacity, description || null],
    (err, result) => {
      if (err) {
        console.error("Error creating room:", err);
        return res.status(500).json({ error: "Failed to create room" });
      }
      res.status(201).json({
        message: "Room created successfully",
        room_id: result.insertId,
      });
    }
  );
};

// Update room
exports.updateRoom = (req, res) => {
  const { id } = req.params;
  const { room_number, room_type, price_per_night, capacity, description, status } = req.body;

  db.query(
    "UPDATE Room SET room_number = ?, room_type = ?, price_per_night = ?, capacity = ?, description = ?, status = ? WHERE room_id = ?",
    [room_number, room_type, price_per_night, capacity, description, status, id],
    (err, result) => {
      if (err) {
        console.error("Error updating room:", err);
        return res.status(500).json({ error: "Failed to update room" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Room not found" });
      }
      res.json({ message: "Room updated successfully" });
    }
  );
};

// Delete room
exports.deleteRoom = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM Room WHERE room_id = ?", [id], (err, result) => {
    if (err) {
      console.error("Error deleting room:", err);
      return res.status(500).json({ error: "Failed to delete room" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Room not found" });
    }
    res.json({ message: "Room deleted successfully" });
  });
};

// Get available rooms for date range
exports.getAvailableRooms = (req, res) => {
  const { check_in, check_out, room_type } = req.query;

  if (!check_in || !check_out) {
    return res.status(400).json({ error: "Check-in and check-out dates are required" });
  }

  let query = `
    SELECT r.* FROM Room r
    WHERE r.status = 'available'
    AND r.room_id NOT IN (
      SELECT room_id FROM Reservation
      WHERE status IN ('confirmed', 'checked_in')
      AND NOT (check_out_date <= ? OR check_in_date >= ?)
    )
  `;
  let params = [check_in, check_out];

  if (room_type) {
    query += " AND r.room_type = ?";
    params.push(room_type);
  }

  query += " ORDER BY r.room_number";

  db.query(query, params, (err, results) => {
    if (err) {
      console.error("Error fetching available rooms:", err);
      return res.status(500).json({ error: "Failed to fetch available rooms" });
    }
    res.json(results);
  });
};



