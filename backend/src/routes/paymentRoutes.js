const express = require("express");
const router = express.Router();
const Razorpay = require("razorpay");
const crypto = require("crypto");
const { supabase } = require("../config/supabaseClient");

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ✅ CREATE ORDER
router.post("/create-order", async (req, res) => {
    try {
        const { amount, currency } = req.body;
        console.log(`[Razorpay] Creating order for amount: ${amount} ${currency || "INR"}`);

        const options = {
            amount: amount * 100, // Amount in paise
            currency: currency || "INR",
            receipt: `receipt_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);
        console.log("[Razorpay] Order created successfully:", order.id);
        res.json(order);
    } catch (err) {
        console.error("Razorpay Order Error Details:", {
            message: err.message,
            description: err.description,
            code: err.code,
            metadata: err.metadata
        });
        res.status(500).json({ error: "Could not create order", details: err.message });
    }
});

// ✅ VERIFY PAYMENT & UPGRADE USER
router.post("/verify-payment", async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, uid } = req.body;
        console.log(`[Razorpay] Verifying payment for Order: ${razorpay_order_id}, User: ${uid}`);

        const sign = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(sign.toString())
            .digest("hex");

        if (razorpay_signature === expectedSign) {
            console.log("[Razorpay] Signature verified. Upgrading user...");
            // Payment verified! Upgrade user to PRO in Supabase
            const { error } = await supabase
                .from("users")
                .update({ is_pro: true })
                .eq("firebase_uid", uid);

            if (error) {
                console.error("Supabase Upgrade Error:", error);
                return res.status(500).json({ success: false, message: "Payment verified but database update failed" });
            }

            console.log("[Razorpay] User upgraded successfully.");
            return res.json({ success: true, message: "Payment verified and user upgraded" });
        } else {
            console.warn("[Razorpay] Invalid signature detected!");
            return res.status(400).json({ success: false, message: "Invalid signature" });
        }
    } catch (err) {
        console.error("Verification Error:", err);
        res.status(500).json({ error: "Internal server error during verification" });
    }
});

module.exports = router;
