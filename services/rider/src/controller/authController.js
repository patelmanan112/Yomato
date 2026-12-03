const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { pool } = require("../config/db");

const register = async (req, res) => {
  try {
    const { name, email, password, status } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    const riderStatus =
      status && ["ACTIVE", "INACTIVE"].includes(status.toUpperCase())
        ? status.toUpperCase()
        : "ACTIVE";

    const existingRider = await pool.query(
      `
      SELECT id
      FROM riders
      WHERE email = $1
      `,
      [email]
    );

    if (existingRider.rows.length > 0) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("Hii");
    
    const result = await pool.query(
      `
      INSERT INTO riders
      (name, email, password, status)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, status, created_at
      `,
      [name, email, hashedPassword, riderStatus]
    );

    res.status(201).json({
      message: "Rider registered successfully",
      rider: result.rows[0]
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const result = await pool.query(
      `
      SELECT *
      FROM riders
      WHERE email = $1
      `,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const rider = result.rows[0];

    const passwordMatch = await bcrypt.compare(password, rider.password);

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        id: rider.id,
        email: rider.email
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );

    res.json({
      message: "Login successful",
      token,
      rider: {
        id: rider.id,
        name: rider.name,
        email: rider.email,
        status: rider.status
      }
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

module.exports = {
  register,
  login
};
