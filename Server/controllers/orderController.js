import pool from "../config/db.js";

// Reusable notification function
const createNotification = async (
  db,
  userId,
  orderId,
  title,
  message
) => {
  await db.query(
    `INSERT INTO notifications (
      user_id,
      order_id,
      title,
      message,
      type
    )
    VALUES ($1, $2, $3, $4, 'order')`,
    [userId, orderId, title, message]
  );
};

// Create a new COD order
export const createOrder = async (req, res) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      street,
      city,
      state,
      zipCode,
      country,
      items,
    } = req.body;

    if (
      !firstName ||
      !lastName ||
      !email ||
      !phone ||
      !street ||
      !city ||
      !state ||
      !zipCode ||
      !country
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all delivery details.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    await client.query("BEGIN");
    transactionStarted = true;

    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const foodId = Number(item.foodId);
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(foodId) ||
        foodId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        throw new Error("Invalid food item or quantity.");
      }

      const foodResult = await client.query(
        `SELECT id, name, price, is_available
         FROM foods
         WHERE id = $1
         FOR UPDATE`,
        [foodId]
      );

      if (foodResult.rows.length === 0) {
        throw new Error("A food item in your cart no longer exists.");
      }

      const food = foodResult.rows[0];

      if (!food.is_available) {
        throw new Error(`${food.name} is currently unavailable.`);
      }

      const price = Number(food.price);
      const totalPrice = price * quantity;

      subtotal += totalPrice;

      orderItems.push({
        foodId: food.id,
        foodName: food.name,
        price,
        quantity,
        totalPrice,
      });
    }

    const deliveryFee = 2;
    const totalAmount = subtotal + deliveryFee;

    const orderResult = await client.query(
      `INSERT INTO orders (
        user_id,
        first_name,
        last_name,
        email,
        phone,
        street,
        city,
        state,
        zip_code,
        country,
        subtotal,
        delivery_fee,
        total_amount
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      RETURNING *`,
      [
        req.user.id,
        firstName,
        lastName,
        email,
        phone,
        street,
        city,
        state,
        zipCode,
        country,
        subtotal,
        deliveryFee,
        totalAmount,
      ]
    );

    const order = orderResult.rows[0];

    for (const item of orderItems) {
      await client.query(
        `INSERT INTO order_items (
          order_id,
          food_id,
          food_name,
          price,
          quantity,
          total_price
        )
        VALUES ($1,$2,$3,$4,$5,$6)`,
        [
          order.id,
          item.foodId,
          item.foodName,
          item.price,
          item.quantity,
          item.totalPrice,
        ]
      );
    }

    await createNotification(
      client,
      req.user.id,
      order.id,
      "Order Placed Successfully",
      `Your order #${order.id} has been placed successfully.`
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order,
      items: orderItems,
    });
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("Create order error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to place order.",
    });
  } finally {
    client.release();
  }
};


// Get logged-in customer's order history
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const ordersResult = await pool.query(
      `SELECT *
       FROM orders
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );

    const orders = ordersResult.rows;

    if (orders.length === 0) {
      return res.status(200).json({
        success: true,
        orders: [],
      });
    }

    const orderIds = orders.map((order) => order.id);

    const itemsResult = await pool.query(
      `SELECT *
       FROM order_items
       WHERE order_id = ANY($1::int[])
       ORDER BY id ASC`,
      [orderIds]
    );

    const ordersWithItems = orders.map((order) => ({
      ...order,
      items: itemsResult.rows.filter(
        (item) => item.order_id === order.id
      ),
    }));

    return res.status(200).json({
      success: true,
      orders: ordersWithItems,
    });
  } catch (error) {
    console.error("Get customer orders error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
};


// Get all customer orders (Admin)
export const getAllOrders = async (req, res) => {
  try {
    const ordersResult = await pool.query(
      `SELECT
        orders.*,
        users.name AS customer_name,
        users.email AS customer_email
       FROM orders
       JOIN users ON orders.user_id = users.id
       ORDER BY orders.created_at DESC`
    );

    const orders = ordersResult.rows;

    if (orders.length === 0) {
      return res.status(200).json({
        success: true,
        orders: [],
      });
    }

    const orderIds = orders.map((order) => order.id);

    const itemsResult = await pool.query(
      `SELECT *
       FROM order_items
       WHERE order_id = ANY($1::int[])
       ORDER BY id ASC`,
      [orderIds]
    );

    const ordersWithItems = orders.map((order) => ({
      ...order,
      items: itemsResult.rows.filter(
        (item) => item.order_id === order.id
      ),
    }));

    return res.status(200).json({
      success: true,
      orders: ordersWithItems,
    });
  } catch (error) {
    console.error("Get all orders error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};


// Update order status (Admin)
export const updateOrderStatus = async (req, res) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const parsedOrderId = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "preparing",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ];

    if (!Number.isInteger(parsedOrderId) || parsedOrderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    await client.query("BEGIN");
    transactionStarted = true;

    const orderResult = await client.query(
      `SELECT
        id,
        user_id,
        status,
        cancelled_by,
        payment_method,
        payment_status
       FROM orders
       WHERE id = $1
       FOR UPDATE`,
      [parsedOrderId]
    );

    if (orderResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const currentOrder = orderResult.rows[0];

    // PhonePe orders must be paid before processing
    if (
      currentOrder.payment_method === "phonepe" &&
      currentOrder.payment_status !== "paid" &&
      [
        "confirmed",
        "preparing",
        "out_for_delivery",
        "delivered",
      ].includes(status)
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: "This PhonePe order cannot be processed until payment is confirmed.",
      });
    }

    // Paid PhonePe orders cannot be cancelled without a refund
    if (
      currentOrder.payment_method === "phonepe" &&
      currentOrder.payment_status === "paid" &&
      status === "cancelled"
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: "This order has already been paid. A refund must be handled before cancellation.",
      });
    }

    // Handle already cancelled orders
    if (currentOrder.status === "cancelled") {
      if (currentOrder.cancelled_by !== "admin") {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(400).json({
          success: false,
          message:
            "This order was cancelled by the customer and cannot be restored.",
        });
      }

      if (status !== "pending") {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(400).json({
          success: false,
          message:
            "Admin-cancelled orders can only be restored to Pending.",
        });
      }

      await client.query(
        `UPDATE order_items
         SET is_ready = FALSE
         WHERE order_id = $1`,
        [parsedOrderId]
      );
    }

    // All items must be ready before delivery
    if (
      currentOrder.status !== "cancelled" &&
      status === "out_for_delivery"
    ) {
      const readinessResult = await client.query(
        `SELECT
           COUNT(*) AS total_items,
           COUNT(*) FILTER (WHERE is_ready = TRUE) AS ready_items
         FROM order_items
         WHERE order_id = $1`,
        [parsedOrderId]
      );

      const totalItems = Number(
        readinessResult.rows[0].total_items
      );

      const readyItems = Number(
        readinessResult.rows[0].ready_items
      );

      if (totalItems === 0 || totalItems !== readyItems) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(400).json({
          success: false,
          message:
            "All food items must be ready before delivery.",
        });
      }
    }

    // Order must be out for delivery before marking delivered
    if (
      currentOrder.status !== "cancelled" &&
      status === "delivered" &&
      currentOrder.status !== "out_for_delivery"
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message:
          "Order must be out for delivery before marking it delivered.",
      });
    }

    await client.query(
      `UPDATE orders
       SET status = $1,
           cancelled_by = CASE
             WHEN $3 THEN 'admin'
             ELSE NULL
           END
       WHERE id = $2`,
      [status, parsedOrderId, status === "cancelled"]
    );

    // Create notification only when the status actually changes
    if (currentOrder.status !== status) {
      const statusMessages = {
        pending: {
          title: "Order Restored",
          message: `Your order #${parsedOrderId} has been restored and is pending.`,
        },
        confirmed: {
          title: "Order Confirmed",
          message: `Your order #${parsedOrderId} has been confirmed.`,
        },
        preparing: {
          title: "Order Being Prepared",
          message: `Your order #${parsedOrderId} is now being prepared.`,
        },
        out_for_delivery: {
          title: "Order Out for Delivery",
          message: `Your order #${parsedOrderId} is out for delivery.`,
        },
        delivered: {
          title: "Order Delivered",
          message: `Your order #${parsedOrderId} has been delivered. Enjoy your meal!`,
        },
        cancelled: {
          title: "Order Cancelled",
          message: `Your order #${parsedOrderId} has been cancelled by the restaurant.`,
        },
      };

      const notification = statusMessages[status];

      await createNotification(
        client,
        currentOrder.user_id,
        parsedOrderId,
        notification.title,
        notification.message
      );
    }

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      message:
        currentOrder.status === "cancelled"
          ? "Order restored successfully."
          : "Order status updated successfully.",
    });
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("Update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update order status.",
    });
  } finally {
    client.release();
  }
};


// Update individual order item readiness (Admin)
export const updateOrderItemReadiness = async (req, res) => {
  const client = await pool.connect();

  try {
    const { orderId, itemId } = req.params;
    const { is_ready } = req.body;

    const parsedOrderId = Number(orderId);
    const parsedItemId = Number(itemId);

    if (
      !Number.isInteger(parsedOrderId) ||
      parsedOrderId <= 0 ||
      !Number.isInteger(parsedItemId) ||
      parsedItemId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order or item ID.",
      });
    }

    if (typeof is_ready !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "is_ready must be true or false.",
      });
    }

    // Prevent preparation of unpaid PhonePe orders
    const orderResult = await client.query(
      `SELECT payment_method, payment_status
       FROM orders
       WHERE id = $1`,
      [parsedOrderId]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const order = orderResult.rows[0];

    if (
      order.payment_method === "phonepe" &&
      order.payment_status !== "paid"
    ) {
      return res.status(400).json({
        success: false,
        message: "Items cannot be prepared until PhonePe payment is confirmed.",
      });
    }

    const result = await client.query(
      `UPDATE order_items
       SET is_ready = $1
       WHERE id = $2 AND order_id = $3
       RETURNING *`,
      [is_ready, parsedItemId, parsedOrderId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Item readiness updated successfully.",
      item: result.rows[0],
    });
  } catch (error) {
    console.error("Update item readiness error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update item readiness.",
    });
  } finally {
    client.release();
  }
};


// Cancel customer's own order
export const cancelMyOrder = async (req, res) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const orderId = Number(req.params.id);
    const userId = req.user.id;

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    await client.query("BEGIN");
    transactionStarted = true;

    const orderResult = await client.query(
      `SELECT
        id,
        status,
        payment_method,
        payment_status
       FROM orders
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [orderId, userId]
    );

    if (orderResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const order = orderResult.rows[0];

    // Paid PhonePe orders require a refund before cancellation
    if (
      order.payment_method === "phonepe" &&
      order.payment_status === "paid"
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: "This order has already been paid. Please contact support for a refund.",
      });
    }

    if (!["pending", "confirmed"].includes(order.status)) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: "This order can no longer be cancelled.",
      });
    }

    await client.query(
      `UPDATE orders
       SET status = 'cancelled',
           cancelled_by = 'customer'
       WHERE id = $1`,
      [orderId]
    );

    await createNotification(
      client,
      userId,
      orderId,
      "Order Cancelled",
      `Your order #${orderId} has been cancelled successfully.`
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully.",
    });
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("Cancel order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel order.",
    });
  } finally {
    client.release();
  }
};