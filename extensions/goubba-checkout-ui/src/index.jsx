import React from 'react';
import {
  reactExtension,
  Banner,
  BlockStack,
  Button,
  Text,
  useApi,
  useApplyAttributeChange,
  useCartLines,
  useTotalAmount,
  useSettings,
} from '@shopify/ui-extensions-react/checkout';

export default reactExtension(
  'purchase.checkout.payment-method-list.render-after',
  () => <GoubbaPay />
);

function GoubbaPay() {
  const { sessionToken, shop, extension } = useApi();
  const cartLines = useCartLines();
  const totalAmount = useTotalAmount();
  const settings = useSettings();
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [success, setSuccess] = React.useState(false);
  const applyAttributeChange = useApplyAttributeChange();

  const handlePayWithGoubba = React.useCallback(async () => {
    setIsProcessing(true);
    setError(null);

    try {
      // Generate a unique checkout identifier based on timestamp
      const checkoutToken = `checkout_${Date.now()}`;

      // Get the total amount from cart
      const amount = parseFloat(totalAmount.amount);

      // Get session token for authentication
      const token = await sessionToken.get();

      // Call your backend to initiate payment
      const appUrl = `https://${shop.myshopifyDomain}`;
      const response = await fetch(`${appUrl}/api/payment/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderId: checkoutToken,
          amount: amount,
        }),
      });

      const data = await response.json();

      if (data.success && data.paymentUrl) {
        // Open payment URL in a popup
        const popup = window.open(
          data.paymentUrl,
          'GoubbaPay',
          'width=600,height=700,scrollbars=yes'
        );

        if (!popup) {
          setError('Please allow popups to complete payment');
          setIsProcessing(false);
          return;
        }

        // Monitor popup closure
        const checkPopup = setInterval(async () => {
          if (popup.closed) {
            clearInterval(checkPopup);

            // Confirm payment
            const confirmResponse = await fetch(`${appUrl}/api/payment/confirm`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
              },
              body: JSON.stringify({
                transactionId: data.transactionId,
                orderId: checkoutToken,
              }),
            });

            const confirmData = await confirmResponse.json();

            if (confirmData.success && (confirmData.status === 'completed' || confirmData.status === 'success')) {
              setSuccess(true);

              // Add payment attribute to order
              await applyAttributeChange({
                type: 'updateAttribute',
                key: '_goubba_payment_id',
                value: data.transactionId,
              });
            } else {
              setError('Payment was not completed');
            }

            setIsProcessing(false);
          }
        }, 500);
      } else {
        setError(data.error || 'Failed to initiate payment');
        setIsProcessing(false);
      }
    } catch (err) {
      console.error('Goubba Pay error:', err);
      setError('An error occurred. Please try again.');
      setIsProcessing(false);
    }
  }, [sessionToken, shop, totalAmount, applyAttributeChange]);

  if (success) {
    return (
      <Banner status="success">
        Payment completed successfully with Goubba Pay!
      </Banner>
    );
  }

  return (
    <BlockStack spacing="base">
      <BlockStack spacing="tight">
        <Text size="medium" emphasis="bold">
          💳 Pay with Goubba
        </Text>
        <Text size="small" appearance="subdued">
          Fast and secure payment with Goubba Wallet or Gift Card
        </Text>
      </BlockStack>

      {error && (
        <Banner status="critical">
          {error}
        </Banner>
      )}

      <Button
        kind="primary"
        onPress={handlePayWithGoubba}
        loading={isProcessing}
        disabled={isProcessing || success}
      >
        {isProcessing ? 'Processing...' : 'Pay with Goubba'}
      </Button>
    </BlockStack>
  );
}
