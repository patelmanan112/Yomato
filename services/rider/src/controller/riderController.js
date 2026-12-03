const { pool } = require("../config/db");

const findRiderById = async (riderId) => {
  const result = await pool.query(
    `
    SELECT id, name, email, status, created_at
    FROM riders
    WHERE id = $1
    `,
    [riderId]
  );

  return result.rows[0] || null;
};

const getProfile = async (req, res) => {
  try {
    const rider = await findRiderById(req.rider.id);

    if (!rider) {
      return res.status(404).json({
        message: "Rider not found"
      });
    }

    res.json({
      rider
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !["ACTIVE", "INACTIVE"].includes(status.toUpperCase())) {
      return res.status(400).json({
        message: "Status must be ACTIVE or INACTIVE"
      });
    }

    const result = await pool.query(
      `
      UPDATE riders
      SET status = $1
      WHERE id = $2
      RETURNING id, name, email, status, created_at
      `,
      [status.toUpperCase(), req.rider.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Rider not found"
      });
    }

    res.json({
      message: `Rider status updated to ${result.rows[0].status}`,
      rider: result.rows[0]
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

const getOrders = async (req, res) => {
  try {
    const rider = await findRiderById(req.rider.id);

    if (!rider) {
      return res.status(404).json({
        message: "Rider not found"
      });
    }

    if (rider.status !== "ACTIVE") {
      return res.status(400).json({
        message: "Rider is INACTIVE. Set status to ACTIVE to receive orders.",
        orders: []
      });
    }

    const result = await pool.query(
      `
      SELECT
        id,
        order_id,
        user_id,
        restaurant_id,
        items,
        total_amount,
        delivery_address,
        rider_id,
        status,
        created_at
      FROM rider_orders
      WHERE (status = 'PENDING' AND rider_id IS NULL)
         OR rider_id = $1
      ORDER BY created_at DESC
      `,
      [req.rider.id]
    );

    res.json({
      orders: result.rows
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};



module.exports = {
  getProfile,
  updateStatus,
  getOrders,
};
