const { pool } = require("../config/db");
const { getChannel, QUEUE } = require("./connection");

const handleOrderCreated = async (event) => {
  const activeRiders = await pool.query(
    `
    SELECT id, name, email
    FROM riders
    WHERE status = 'ACTIVE'
    `
  );

  if (activeRiders.rows.length === 0) {
    console.log(
      `Order #${event.orderId} received, but no ACTIVE riders are available`
    );
    return;
  }

  await pool.query(
    `
    INSERT INTO rider_orders
    (order_id, user_id, restaurant_id, items, total_amount, delivery_address)
    VALUES ($1, $2, $3, $4, $5, $6)
    ON CONFLICT (order_id) DO NOTHING
    `,
    [
      event.orderId,
      event.userId,
      event.restaurantId,
      JSON.stringify(event.items),
      event.totalAmount,
      event.deliveryAddress
    ]
  );

  console.log("\n========== Rider Order Notification ==========");
  console.log("Event:", event.type);
  console.log("Order ID:", event.orderId);
  console.log("Restaurant ID:", event.restaurantId);
  console.log("Delivery Address:", event.deliveryAddress);
  console.log("Total Amount:", event.totalAmount);
  console.log(
    "Notified Active Riders:",
    activeRiders.rows.map((r) => `${r.name} (id=${r.id})`).join(", ")
  );
  console.log("==============================================\n");
};

const handleOrderCancelled = async (event) => {
  await pool.query(
    `
    UPDATE rider_orders
    SET status = 'CANCELLED'
    WHERE order_id = $1
    `,
    [event.orderId]
  );

  console.log("\n========== Rider Order Notification ==========");
  console.log("Event:", event.type);
  console.log("Order ID:", event.orderId);
  console.log("Order marked as CANCELLED for riders");
  console.log("==============================================\n");
};

const startConsumer = () => {
  const channel = getChannel();

  if (!channel) {
    throw new Error("RabbitMQ channel is not ready");
  }

  channel.consume(QUEUE, async (message) => {
    if (!message) {
      return;
    }

    try {
      const event = JSON.parse(message.content.toString());

      if (event.type === "order.created") {
        await handleOrderCreated(event);
      } else if (event.type === "order.cancelled") {
        await handleOrderCancelled(event);
      }

      channel.ack(message);
    } catch (error) {
      console.error("Event processing failed:", error.message);
      channel.nack(message, false, false);
    }
  });

  console.log("Rider Service listening for order events");
};

module.exports = startConsumer;
