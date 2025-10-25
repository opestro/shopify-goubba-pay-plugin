# Goubba Pay - Checkout Extension Setup ✅

## Overview

The Goubba Pay Checkout Extension adds a payment button directly in the Shopify checkout page, providing a seamless payment experience for customers.

## What You Get

### 1. **Checkout Button** 
- A beautiful "Pay with Goubba" button appears in the checkout payment section
- Positioned after standard payment methods
- Styled to match Shopify's checkout design

### 2. **Popup Payment Flow**
- Click button → Opens Goubba payment page in popup
- Customer pays with Goubba Wallet or Gift Card
- Popup closes automatically after payment
- Order is marked as paid

### 3. **Real-time Status Updates**
- Success banner when payment completes
- Error messages if something goes wrong
- Loading states during processing

## Architecture

```
┌─────────────────────────┐
│  Shopify Checkout Page  │
│                         │
│  ┌───────────────────┐  │
│  │  Payment Methods  │  │
│  ├───────────────────┤  │
│  │  Credit Card      │  │
│  │  PayPal           │  │
│  │  [OTHER METHODS]  │  │
│  ├───────────────────┤  │
│  │ 💳 Pay with       │  │ ← Goubba Extension
│  │    Goubba         │  │
│  └───────────────────┘  │
└─────────────────────────┘
           ↓ (Click)
┌─────────────────────────┐
│   Goubba Pay Popup      │
│   (600x700)             │
│                         │
│   Customer enters       │
│   payment details       │
│                         │
│   ✓ Payment Complete    │
└─────────────────────────┘
           ↓ (Auto-close)
┌─────────────────────────┐
│   Order Marked Paid     │
│   Checkout Complete     │
└─────────────────────────┘
```

## Files Structure

```
extensions/goubba-checkout-ui/
├── src/
│   └── index.jsx                 # Main React component
├── shopify.extension.toml        # Extension config
├── package.json                  # Dependencies
├── vite.config.js                # Build config
└── README.md                     # Extension docs

app/routes/
├── api.payment.initiate.tsx      # Public API: Start payment
├── api.payment.confirm.tsx       # Public API: Confirm payment
├── api.payment.success.tsx       # Success callback page
└── api.payment.cancel.tsx        # Cancel callback page
```

## How It Works

### Step 1: Customer Clicks Button
```javascript
// Checkout UI Extension (src/index.jsx)
<Button onPress={handlePayWithGoubba}>
  Pay with Goubba
</Button>
```

### Step 2: Initiate Payment
```javascript
// Calls /api/payment/initiate
{
  orderId: "123456",
  amount: 99.99
}
// Returns: { paymentUrl: "https://goubba.com/pay/..." }
```

### Step 3: Open Popup
```javascript
window.open(paymentUrl, 'GoubbaPay', 'width=600,height=700')
```

### Step 4: Monitor Popup
```javascript
// Polls every 500ms to check if popup closed
setInterval(() => {
  if (popup.closed) {
    // Call confirm endpoint
    confirmPayment();
  }
}, 500);
```

### Step 5: Confirm Payment
```javascript
// Calls /api/payment/confirm
{
  transactionId: "9d365e1a-...",
  orderId: "123456"
}
// Returns: { status: "completed" }
```

### Step 6: Update Checkout
```javascript
// Shows success banner
// Marks order as paid
// Customer proceeds to complete checkout
```

## API Routes (Public - No Auth Required)

### POST `/api/payment/initiate`
**Purpose:** Create a Goubba payment session

**Body:**
```json
{
  "orderId": "123456",
  "amount": 99.99
}
```

**Response:**
```json
{
  "success": true,
  "paymentUrl": "https://stage.admin.goubba.com/checkout?transaction=...",
  "transactionId": "9d365e1a-e73a-43ae-8745-9938272b3604"
}
```

### POST `/api/payment/confirm`
**Purpose:** Verify payment was completed

**Body:**
```json
{
  "transactionId": "9d365e1a-...",
  "orderId": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "status": "completed",
  "data": { ... }
}
```

### GET `/api/payment/success?orderId=123`
**Purpose:** Success callback page (shown in popup)

**Response:** HTML page with success message

### GET `/api/payment/cancel?orderId=123`
**Purpose:** Cancel callback page (shown in popup)

**Response:** HTML page with cancel message

## Deployment

### 1. **Deploy Extension**
```bash
cd /Users/Apple/dev/goubba-shopify-pay
npm run deploy
```

### 2. **Select Extension**
When prompted, select:
- `goubba-checkout-ui` extension

### 3. **Activate in Shopify Admin**
1. Go to your Shopify Admin
2. Navigate to Settings → Checkout
3. Scroll to "Checkout extensions"
4. Find "Goubba Pay Checkout UI"
5. Click "Activate"

### 4. **Test**
1. Configure Goubba settings (API key, enable)
2. Create a test order
3. Go to checkout
4. Look for "Pay with Goubba" button
5. Click and complete payment

## Configuration Required

Before the extension works, make sure:

1. ✅ Goubba API key is configured in Settings
2. ✅ Environment is set (Sandbox/Production)
3. ✅ Goubba Pay is **enabled** in Settings
4. ✅ Extension is deployed and activated

## Testing Checklist

- [ ] Extension appears in checkout
- [ ] Button text is visible and clear
- [ ] Click button → popup opens
- [ ] Popup loads Goubba payment page
- [ ] Complete payment in popup
- [ ] Popup closes automatically
- [ ] Success message appears
- [ ] Order is marked as paid
- [ ] Can complete checkout

## Troubleshooting

### Button doesn't appear
- **Cause:** Extension not deployed or activated
- **Fix:** Run `npm run deploy` and activate in Shopify Admin

### Popup is blocked
- **Cause:** Browser blocking popups
- **Fix:** Allow popups for your store domain

### Payment fails
- **Cause:** API key not configured or incorrect
- **Fix:** Check Settings page, verify API key

### "Not configured" error
- **Cause:** Goubba Pay is not enabled
- **Fix:** Go to Settings → Enable Goubba Pay

### Popup doesn't close
- **Cause:** Payment not completing on Goubba side
- **Fix:** Check Goubba account, verify transaction

## UI/UX Features

✅ **Loading States**
- Button shows "Processing..." while working
- Prevents double-clicks

✅ **Error Handling**
- Clear error messages
- Recoverable states

✅ **Success Feedback**
- Green success banner
- Clear confirmation message

✅ **Responsive Design**
- Works on mobile and desktop
- Popup sized appropriately

✅ **Accessibility**
- Proper ARIA labels
- Keyboard navigation support

## Extension Targeting

The extension uses:
```toml
target = "purchase.checkout.payment-method-list.render-after"
```

This places the button **after** all standard payment methods, making it a supplementary payment option.

## Benefits of Checkout Extension

1. **Native Integration** - Looks like part of Shopify checkout
2. **No Page Reload** - Popup-based, fast experience
3. **Mobile Friendly** - Works on all devices
4. **Secure** - No sensitive data handling
5. **Easy** - One-click payment initiation

## Next Steps

1. Deploy: `npm run deploy`
2. Activate in Shopify Admin
3. Test with sandbox API
4. Switch to production when ready
5. Monitor transactions in app admin

---

**Status**: ✅ Complete and Ready to Deploy
**Deployment**: Run `npm run deploy` to activate

