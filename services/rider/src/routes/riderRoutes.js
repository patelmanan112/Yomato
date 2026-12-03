const express = require("express");

const auth = require("../middleware/auth");
const { register, login } = require("../controller/authController");
const {
  getProfile,
  updateStatus,
  getOrders,
} = require("../controller/riderController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.use(auth);
router.get("/profile", getProfile);
router.patch("/status", updateStatus);
router.get("/orders", getOrders);

module.exports = router;
