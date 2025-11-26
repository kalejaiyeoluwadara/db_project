// controllers/guestController.js
const db = require("../db");

// Get all guests
exports.getAllGuests = (req, res) => {
  db.query("SELECT * FROM Guest ORDER BY created_at DESC", (err, results) => {
    if (err) {
      console.error("Error fetching guests:", err);
      return res.status(500).json({ error: "Failed to fetch guests" });
    }
    res.json(results);
  });
};

// Get guest by ID
exports.getGuestById = (req, res) => {
  const { id } = req.params;
  db.query("SELECT * FROM Guest WHERE guest_id = ?", [id], (err, results) => {
    if (err) {
      console.error("Error fetching guest:", err);
      return res.status(500).json({ error: "Failed to fetch guest" });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: "Guest not found" });
    }
    res.json(results[0]);
  });
};

// Create new guest
exports.createGuest = (req, res) => {
  const { name, email, phone, address, id_number } = req.body;
  
  if (!name || !email || !phone) {
    return res.status(400).json({ error: "Name, email, and phone are required" });
  }

  db.query(
    "INSERT INTO Guest (name, email, phone, address, id_number) VALUES (?, ?, ?, ?, ?)",
    [name, email, phone, address || null, id_number || null],
    (err, result) => {
      if (err) {
        console.error("Error creating guest:", err);
        return res.status(500).json({ error: "Failed to create guest" });
      }
      res.status(201).json({
        message: "Guest created successfully",
        guest_id: result.insertId,
      });
    }
  );
};

// Update guest
exports.updateGuest = (req, res) => {
  const { id } = req.params;
  const { name, email, phone, address, id_number } = req.body;

  db.query(
    "UPDATE Guest SET name = ?, email = ?, phone = ?, address = ?, id_number = ? WHERE guest_id = ?",
    [name, email, phone, address, id_number, id],
    (err, result) => {
      if (err) {
        console.error("Error updating guest:", err);
        return res.status(500).json({ error: "Failed to update guest" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Guest not found" });
      }
      res.json({ message: "Guest updated successfully" });
    }
  );
};

// Delete guest
exports.deleteGuest = (req, res) => {
  const { id } = req.params;
  
  db.query("DELETE FROM Guest WHERE guest_id = ?", [id], (err, result) => {
    if (err) {
      console.error("Error deleting guest:", err);
      return res.status(500).json({ error: "Failed to delete guest" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Guest not found" });
    }
    res.json({ message: "Guest deleted successfully" });
  });
};



