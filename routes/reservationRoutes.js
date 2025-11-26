// routes/reservationRoutes.js
const express = require("express");
const router = express.Router();
const reservationController = require("../controllers/reservationController");

router.get("/", reservationController.getAllReservations);
router.get("/:id", reservationController.getReservationById);
router.get("/guest/:guestId", reservationController.getReservationsByGuest);
router.post("/", reservationController.createReservation);
router.put("/:id", reservationController.updateReservation);
router.patch("/:id/cancel", reservationController.cancelReservation);
router.patch("/:id/checkin", reservationController.checkIn);
router.patch("/:id/checkout", reservationController.checkOut);

module.exports = router;

