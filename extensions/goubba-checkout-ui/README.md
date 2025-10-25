# Goubba Pay - Checkout UI Extension

This extension adds a **Goubba Pay** button to the Shopify checkout page, allowing customers to pay using Goubba Wallet or Gift Cards.

## What it does

- Adds a "Pay with Goubba" button in the checkout payment methods section
- Opens Goubba payment page in a popup when clicked
- Automatically processes the payment and marks the order as paid
- Shows success/error messages to the customer

## How it works

1. Customer reaches the payment step in checkout
2. Sees "Pay with Goubba" button below other payment methods
3. Clicks the button → popup opens with Goubba checkout
4. Customer completes payment in the popup
5. Popup closes automatically
6. Order is marked as paid and customer can complete checkout

## Installation

The extension is automatically detected and deployed when you run:

```bash
npm run dev
# or
npm run deploy
```

## Configuration

Make sure you have configured Goubba Pay settings in the app admin:
1. Go to Settings in the Shopify app
2. Enter your Goubba API key
3. Select environment (Sandbox/Production)
4. Enable Goubba Pay

## Files

- `src/index.jsx` - Main React component for the checkout UI
- `shopify.extension.toml` - Extension configuration
- `package.json` - Dependencies
- `vite.config.js` - Build configuration

## API Endpoints Used

- `/api/payment/initiate` - Initiates payment with Goubba
- `/api/payment/confirm` - Confirms payment status
- `/api/payment/success` - Success callback page
- `/api/payment/cancel` - Cancel callback page

## Testing

1. Make sure Goubba Pay is configured in sandbox mode
2. Create a test product and add to cart
3. Go to checkout
4. Look for "Pay with Goubba" button
5. Click and complete payment in popup
6. Verify order is marked as paid

## Troubleshooting

**Button doesn't appear:**
- Check that extension is deployed: `npm run deploy`
- Verify Goubba Pay is enabled in Settings
- Clear browser cache and refresh checkout

**Popup is blocked:**
- Allow popups for your store domain
- Try in a different browser

**Payment fails:**
- Verify API key is correct in Settings
- Check you're using the right environment (sandbox/production)
- Check browser console for errors

