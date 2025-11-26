// controllers/dashboardController.js
const db = require("../db");

// Get dashboard statistics
exports.getDashboardStats = (req, res) => {
  const stats = {};

  // Total rooms
  db.query("SELECT COUNT(*) as total FROM Room", (err, result) => {
    if (err) return res.status(500).json({ error: "Failed to fetch stats" });
    stats.totalRooms = result[0].total;

    // Available rooms
    db.query("SELECT COUNT(*) as available FROM Room WHERE status = 'available'", (err, result) => {
      if (err) return res.status(500).json({ error: "Failed to fetch stats" });
      stats.availableRooms = result[0].available;

      // Occupied rooms
      db.query(
        "SELECT COUNT(DISTINCT room_id) as occupied FROM Reservation WHERE status = 'checked_in'",
        (err, result) => {
          if (err) return res.status(500).json({ error: "Failed to fetch stats" });
          stats.occupiedRooms = result[0].occupied;

          // Total guests
          db.query("SELECT COUNT(*) as total FROM Guest", (err, result) => {
            if (err) return res.status(500).json({ error: "Failed to fetch stats" });
            stats.totalGuests = result[0].total;

            // Today's check-ins
            db.query(
              "SELECT COUNT(*) as checkins FROM Reservation WHERE DATE(check_in_date) = CURDATE() AND status = 'confirmed'",
              (err, result) => {
                if (err) return res.status(500).json({ error: "Failed to fetch stats" });
                stats.todayCheckIns = result[0].checkins;

                // Today's check-outs
                db.query(
                  "SELECT COUNT(*) as checkouts FROM Reservation WHERE DATE(check_out_date) = CURDATE() AND status = 'checked_in'",
                  (err, result) => {
                    if (err) return res.status(500).json({ error: "Failed to fetch stats" });
                    stats.todayCheckOuts = result[0].checkouts;

                    // Total revenue (this month)
                    db.query(
                      "SELECT SUM(amount) as revenue FROM Payment WHERE MONTH(payment_date) = MONTH(CURDATE()) AND YEAR(payment_date) = YEAR(CURDATE())",
                      (err, result) => {
                        if (err) return res.status(500).json({ error: "Failed to fetch stats" });
                        stats.monthlyRevenue = result[0].revenue || 0;

                        // Active reservations
                        db.query(
                          "SELECT COUNT(*) as active FROM Reservation WHERE status IN ('confirmed', 'checked_in')",
                          (err, result) => {
                            if (err) return res.status(500).json({ error: "Failed to fetch stats" });
                            stats.activeReservations = result[0].active;

                            res.json(stats);
                          }
                        );
                      }
                    );
                  }
                );
              }
            );
          });
        }
      );
    });
  });
};

// Get recent activities
exports.getRecentActivities = (req, res) => {
  const query = `
    SELECT 'reservation' as type, r.reservation_id as id, g.name as guest_name, 
           rm.room_number, r.status, r.created_at as timestamp
    FROM Reservation r
    JOIN Guest g ON r.guest_id = g.guest_id
    JOIN Room rm ON r.room_id = rm.room_id
    ORDER BY r.created_at DESC
    LIMIT 10
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Error fetching activities:", err);
      return res.status(500).json({ error: "Failed to fetch activities" });
    }
    res.json(results);
  });
};



