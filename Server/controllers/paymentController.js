import pool from "../config/db.js";
import { randomUUID } from "crypto";
import { StandardCheckoutPayRequest } from "@phonepe-pg/pg-sdk-node";

import getPhonePeClient from "../config/phonepe.js";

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

// Create PhonePe payment
export const createPhonePePayment = async (req, res) => {
  const db = await pool.connect();
  let transactionStarted = false;
  let merchantOrderId;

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

    await db.query("BEGIN");
    transactionStarted = true;

    let subtotal = 0;
    const orderItems = [];

    // Calculate prices using database values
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

      const foodResult = await db.query(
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
    const totalAmount = Number(
      (subtotal + deliveryFee).toFixed(2)
    );

    merchantOrderId = `YY_${randomUUID()}`;

    // Convert rupees into paise
    const amountInPaise = Math.round(totalAmount * 100);

    // Create database order
    const orderResult = await db.query(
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
        total_amount,
        status,
        payment_status,
        payment_method,
        merchant_order_id
      )
      VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,
        $11,$12,$13,'pending','pending','phonepe',$14
      )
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
        merchantOrderId,
      ]
    );

    const order = orderResult.rows[0];

    // Insert order items
    for (const item of orderItems) {
      await db.query(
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

    await db.query("COMMIT");
    transactionStarted = false;

    // Initialize PhonePe client
    const phonePeClient = getPhonePeClient();

    const clientUrl = process.env.CLIENT_URL;

    if (!clientUrl) {
      throw new Error("CLIENT_URL is missing in Server/.env");
    }

    const redirectUrl =
      `${clientUrl.replace(/\/$/, "")}/payment-result` +
      `?merchantOrderId=${encodeURIComponent(merchantOrderId)}`;

      console.log("PHONEPE REDIRECT URL:", redirectUrl);
    // Build PhonePe payment request
    const paymentRequest = StandardCheckoutPayRequest
      .builder()
      .merchantOrderId(merchantOrderId)
      .amount(amountInPaise)
      .redirectUrl(redirectUrl)
      .build();

    // Initiate PhonePe checkout
    const paymentResponse = await phonePeClient.pay(
      paymentRequest
    );

    return res.status(201).json({
      success: true,
      message: "PhonePe payment initiated successfully.",
      orderId: order.id,
      merchantOrderId,
      redirectUrl: paymentResponse.redirectUrl,
    });

  } catch (error) {
    if (transactionStarted) {
      await db.query("ROLLBACK");
    }

    // Mark payment as failed if checkout initiation failed
    if (merchantOrderId) {
      try {
        await pool.query(
          `UPDATE orders
           SET payment_status = 'failed'
           WHERE merchant_order_id = $1
             AND payment_status = 'pending'`,
          [merchantOrderId]
        );
      } catch (updateError) {
        console.error(
          "Payment failure update error:",
          updateError.message
        );
      }
    }

    console.error("PhonePe payment creation error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to initiate PhonePe payment.",
    });

  } finally {
    db.release();
  }
};


// Verify PhonePe payment
export const verifyPhonePePayment = async (req, res) => {
  const db = await pool.connect();
  let transactionStarted = false;

  try {
    const { merchantOrderId } = req.params;

    if (!merchantOrderId) {
      return res.status(400).json({
        success: false,
        message: "Merchant order ID is required.",
      });
    }

    // Find order belonging to logged-in customer
    const orderResult = await db.query(
      `SELECT *
       FROM orders
       WHERE merchant_order_id = $1
         AND user_id = $2`,
      [merchantOrderId, req.user.id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Payment order not found.",
      });
    }

    const order = orderResult.rows[0];

    if (order.payment_status === "paid") {
      return res.status(200).json({
        success: true,
        paymentStatus: "paid",
        message: "Payment already verified.",
        orderId: order.id,
      });
    }

    // Verify directly with PhonePe
    const phonePeClient = getPhonePeClient();

    const phonePeResponse =
      await phonePeClient.getOrderStatus(merchantOrderId);

      console.log(
    "PHONEPE STATUS RESPONSE:",
    JSON.stringify(phonePeResponse, null, 2)
    );
    const paymentState = phonePeResponse.state;

    await db.query("BEGIN");
    transactionStarted = true;

    // Lock order to prevent concurrent payment updates
    const lockedOrderResult = await db.query(
      `SELECT *
       FROM orders
       WHERE id = $1
       FOR UPDATE`,
      [order.id]
    );

    if (lockedOrderResult.rows.length === 0) {
      throw new Error("Payment order not found.");
    }

    const lockedOrder = lockedOrderResult.rows[0];

    let paymentStatus = lockedOrder.payment_status;

    // Only update and notify if not already paid
    if (lockedOrder.payment_status !== "paid") {
      if (paymentState === "COMPLETED") {
        await db.query(
          `UPDATE orders
           SET payment_status = 'paid'
           WHERE id = $1`,
          [order.id]
        );

        paymentStatus = "paid";

        await createNotification(
          db,
          req.user.id,
          order.id,
          "Payment Successful",
          `Payment for your order #${order.id} was successful.`
        );

      } else if (
        paymentState === "FAILED" ||
        paymentState === "DECLINED"
      ) {
        await db.query(
          `UPDATE orders
           SET payment_status = 'failed'
           WHERE id = $1
             AND payment_status != 'paid'`,
          [order.id]
        );

        paymentStatus = "failed";
      }
    }

    await db.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      paymentStatus,
      phonePeState: paymentState,
      orderId: order.id,
      message:
        paymentStatus === "paid"
          ? "Payment verified successfully."
          : paymentStatus === "failed"
            ? "Payment failed."
            : "Payment is still pending.",
    });

  } catch (error) {
    if (transactionStarted) {
      await db.query("ROLLBACK");
    }

    console.error("PhonePe verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify PhonePe payment.",
    });

  } finally {
    db.release();
  }
};