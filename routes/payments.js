const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const App = require('../models/App');
const auth = require('../middleware/auth');

const router = express.Router();

// Create a payment intent for app purchase
router.post('/create-payment-intent', auth, async (req, res) => {
  try {
    const { appId, amount, currency = 'cny' } = req.body;

    // Verify that the app belongs to the user or is available for purchase
    const app = await App.findById(appId);
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }

    // Create a PaymentIntent with the order amount and currency
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe uses smallest currency unit (cents)
      currency: currency.toLowerCase(),
      metadata: {
        userId: req.userId,
        appId: appId,
        appType: app.type,
        appTitle: app.title
      }
    });

    // Save payment record
    const newPayment = new Payment({
      userId: req.userId,
      appId: appId,
      amount: amount,
      currency: currency.toUpperCase(),
      stripePaymentIntentId: paymentIntent.id,
      paymentMethod: 'card',
      metadata: {
        appType: app.type,
        appTitle: app.title
      }
    });

    await newPayment.save();

    res.send({
      clientSecret: paymentIntent.client_secret
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Handle webhook from Stripe
router.post('/webhook', express.raw({type: 'application/json'}), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error(`Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntentSucceeded = event.data.object;
      // Update payment status and app purchase status
      try {
        await Payment.findOneAndUpdate(
          { stripePaymentIntentId: paymentIntentSucceeded.id },
          { status: 'completed', receiptUrl: paymentIntentSucceeded.receipt_url }
        );
        
        // Mark app as purchased
        await App.findOneAndUpdate(
          { _id: paymentIntentSucceeded.metadata.appId },
          { 
            'purchaseStatus.isPurchased': true,
            'purchaseStatus.purchasedAt': new Date(),
            'purchaseStatus.transactionId': paymentIntentSucceeded.id
          }
        );
      } catch (updateError) {
        console.error('Error updating payment/app status:', updateError);
      }
      break;
      
    case 'payment_intent.payment_failed':
      const paymentIntentFailed = event.data.object;
      // Update payment status to failed
      try {
        await Payment.findOneAndUpdate(
          { stripePaymentIntentId: paymentIntentFailed.id },
          { status: 'failed' }
        );
      } catch (updateError) {
        console.error('Error updating payment status:', updateError);
      }
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

// Get user's payment history
router.get('/history', auth, async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;