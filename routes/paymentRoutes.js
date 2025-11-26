// routes/paymentRoutes.js
const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");

router.get("/", paymentController.getAllPayments);
router.get("/:id", paymentController.getPaymentById);
router.get("/reservation/:reservationId", paymentController.getPaymentsByReservation);
router.post("/", paymentController.createPayment);
router.patch("/:id/status", paymentController.updatePaymentStatus);

module.exports = router;

