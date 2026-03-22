import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import crypto from "crypto";

const router = Router();

function generateOrderNumber(): string {
  const date = new Date();
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `SVR${yy}${mm}${dd}${rand}`;
}

router.post("/orders", async (req, res) => {
  try {
    const {
      customerName, customerEmail, customerPhone,
      shippingAddress, city, state, pincode,
      items, subtotal, shipping, total,
      razorpayOrderId, razorpayPaymentId, razorpaySignature,
    } = req.body;

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (keySecret && razorpayOrderId && razorpayPaymentId && razorpaySignature) {
      const hmac = crypto.createHmac("sha256", keySecret);
      hmac.update(`${razorpayOrderId}|${razorpayPaymentId}`);
      const expectedSig = hmac.digest("hex");
      if (expectedSig !== razorpaySignature) {
        return res.status(400).json({ error: "Payment verification failed" });
      }
    }

    const orderNumber = generateOrderNumber();
    const [order] = await db.insert(ordersTable).values({
      orderNumber,
      customerName, customerEmail, customerPhone,
      shippingAddress, city, state, pincode,
      items, subtotal, shipping: shipping ?? 0, total,
      status: "processing",
      razorpayOrderId, razorpayPaymentId, razorpaySignature,
    }).returning();

    res.json(order);
  } catch (err) {
    console.error("POST /orders error:", err);
    res.status(500).json({ error: "Failed to create order" });
  }
});

router.get("/orders/:orderNumber", async (req, res) => {
  try {
    const [order] = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.orderNumber, req.params.orderNumber));
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch order" });
  }
});

export default router;
