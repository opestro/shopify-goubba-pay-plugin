# Goubba Pay - Shopify Integration Setup Guide

## Overview
This Shopify app integrates Goubba Pay as a payment method, allowing merchants to accept payments through the Goubba payment gateway with a simple popup checkout experience.

## Features
- ✅ Configure Goubba API key in settings
- ✅ Popup-based checkout (no redirect needed)
- ✅ Support for Sandbox and Production environments
- ✅ Automatic order marking as paid after successful payment
- ✅ Order management interface

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Setup
The database has already been migrated with the following tables:
- `GoubbaMerchantSettings` - Stores merchant API keys and settings
- `GoubaPaymentTransaction` - Tracks payment transactions

### 3. Configure Shopify App
The app requires the following scopes (already configured in `shopify.app.toml`):
- `read_orders` - Read order information
- `write_orders` - Update order payment status
- `write_payment_gateways` - Manage payment methods
- `write_payment_sessions` - Create payment sessions

### 4. Run the App
```bash
npm run dev
```

## Merchant Setup

### Step 1: Configure Settings
1. Install the app in your Shopify store
2. Navigate to **Settings** in the app
3. Enter your Goubba Pay API key
4. Select environment (Sandbox or Production)
5. Enable Goubba Pay
6. Click **Save**

### Step 2: Process Payments
1. Go to **Orders** in the app
2. Find an order with "Pending" payment status
3. Click **Pay with Goubba**
4. A popup opens with the Goubba checkout page
5. Customer completes payment
6. Popup closes automatically
7. Order is marked as paid in Shopify

## API Endpoints

### Internal App Routes

#### POST `/app/payment/initiate`
Initiates a payment with Goubba Pay
```json
{
  "orderId": "123456",
  "amount": 1000
}
```

#### POST `/app/payment/confirm`
Confirms payment status with Goubba API
```json
{
  "transactionId": "9d365e1a-e73a-43ae-8745-9938272b3604",
  "orderId": "123456"
}
```

#### GET `/app/payment/success?orderId=123`
Success callback page (shown in popup after payment)

#### GET `/app/payment/cancel?orderId=123`
Cancel callback page (shown in popup if payment is cancelled)

## How It Works

1. **Merchant clicks "Pay with Goubba"**
   - App calls `/app/payment/initiate`
   - Goubba API returns a payment URL
   - Payment URL opens in a popup window

2. **Customer completes payment in popup**
   - Customer enters payment details on Goubba page
   - Goubba processes the payment
   - Redirects to success or cancel URL

3. **App confirms payment**
   - App detects popup closure
   - Calls `/app/payment/confirm` to verify status
   - If successful, marks order as paid using Shopify Admin API

4. **Order updated**
   - Shopify order is marked as paid
   - Transaction is stored in database
   - Merchant sees updated status

## Environment Variables

Make sure these are set in your `.env` file:
```
SHOPIFY_API_KEY=your_shopify_api_key
SHOPIFY_API_SECRET=your_shopify_api_secret
SCOPES=write_products,read_orders,write_orders,write_payment_gateways,write_payment_sessions
```

## Database Schema

### GoubbaMerchantSettings
```prisma
model GoubbaMerchantSettings {
  id          String   @id @default(uuid())
  shop        String   @unique
  apiKey      String
  environment String   @default("sandbox")
  enabled     Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

### GoubaPaymentTransaction
```prisma
model GoubaPaymentTransaction {
  id              String   @id @default(uuid())
  shop            String
  orderId         String
  transactionId   String   @unique
  amount          Float
  status          String
  goubaResponse   String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

## Goubba API Integration

The app integrates with two Goubba API endpoints:

### Initiate Checkout
- **Endpoint**: `POST /business/checkout/initiate`
- **Purpose**: Creates a new payment session
- **Returns**: Payment URL for the popup

### Confirm Payment
- **Endpoint**: `POST /business/checkout/confirm/{transactionId}`
- **Purpose**: Verifies payment status
- **Returns**: Transaction status (pending/completed/failed)

## Troubleshooting

### Payment popup not opening
- Check browser popup blocker settings
- Ensure Goubba API key is configured correctly

### Order not marking as paid
- Verify the app has `write_orders` scope
- Check that payment confirmation is successful
- Review app logs for errors

### API errors
- Verify API key is correct
- Check environment setting (sandbox vs production)
- Ensure your IP is whitelisted in Goubba merchant dashboard

## Support
For issues with:
- **Shopify integration**: Check app logs and Shopify API status
- **Goubba API**: Contact Goubba support or check DOCS.md
- **Payment processing**: Review transaction logs in the database

## Next Steps
- Test in Sandbox environment first
- Switch to Production when ready
- Monitor transactions in the Orders page
- Set up IP whitelisting in Goubba merchant dashboard

