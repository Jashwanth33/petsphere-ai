const db = require('../config/database');

exports.createOrder = async (req, res) => {
  try {
    const { amount, listingId, productId, sellerId, paymentMethod = 'upi' } = req.body;
    const orderId = `ORD_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;

    // In production, this would call Razorpay API
    // const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY, key_secret: process.env.RAZORPAY_SECRET });
    // const order = await razorpay.orders.create({ amount: amount * 100, currency: 'INR', receipt: orderId });

    const razorpayOrderId = `order_${Date.now()}`;

    await db.query(
      `INSERT INTO orders (buyer_id, seller_id, listing_id, product_id, total_amount, commission_amount, payment_method, payment_status, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'created', 'pending')`,
      [req.user.id, sellerId, listingId || null, productId || null, amount, Math.round(amount * 0.05), paymentMethod]
    );

    res.json({
      orderId: razorpayOrderId,
      amount: amount * 100,
      currency: 'INR',
      paymentMethods: {
        upi: true,
        card: true,
        netbanking: true,
        wallet: true
      },
      upiIntent: paymentMethod === 'upi' ? {
        vpa: 'petsphere@razorpay',
        payeeName: 'PetSphere India',
        transactionNote: `Payment for order ${orderId}`
      } : null
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create payment order.' });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

    // In production: verify signature with crypto
    // const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET)
    //   .update(razorpayOrderId + '|' + razorpayPaymentId).digest('hex');

    await db.query(
      `UPDATE orders SET payment_status = 'paid', status = 'confirmed', tracking_number = $1 WHERE id = $2`,
      [razorpayPaymentId, orderId]
    );

    res.json({ success: true, message: 'Payment verified successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Payment verification failed.' });
  }
};

exports.getPaymentMethods = async (req, res) => {
  res.json({
    methods: [
      { id: 'upi', name: 'UPI', icon: '📱', description: 'Google Pay, PhonePe, Paytm, BHIM', popular: true },
      { id: 'card', name: 'Credit/Debit Card', icon: '💳', description: 'Visa, Mastercard, RuPay' },
      { id: 'netbanking', name: 'Net Banking', icon: '🏦', description: 'All major Indian banks' },
      { id: 'wallet', name: 'Wallets', icon: '👛', description: 'Paytm, PhonePe, Amazon Pay' },
      { id: 'cod', name: 'Cash on Delivery', icon: '💵', description: 'Pay when delivered (available for accessories)' }
    ]
  });
};
