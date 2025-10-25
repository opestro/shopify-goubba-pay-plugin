import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, useNavigate } from "@remix-run/react";
import {
  Page,
  Card,
  Button,
  BlockStack,
  Text,
  Banner,
  TextField,
  FormLayout,
} from "@shopify/polaris";
import { useState, useCallback } from "react";
import { authenticate } from "../shopify.server";
import { getGoubbaSettings } from "../models/goubbaMerchantSettings.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const settings = await getGoubbaSettings(session.shop);

  return json({
    isConfigured: settings?.enabled || false,
  });
};

export default function Orders() {
  const { isConfigured } = useLoaderData<typeof loader>();
  const navigate = useNavigate();

  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handlePayWithGoubba = useCallback(async () => {
    if (!orderId || !amount) {
      setStatusMessage({ type: "error", text: "Please enter both Order ID and Amount" });
      return;
    }

    setIsProcessing(true);
    setStatusMessage(null);

    try {
      // Initiate payment
      const response = await fetch("/app/payment/initiate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: orderId,
          amount: parseFloat(amount),
        }),
      });

      const data = await response.json();

      if (data.success && data.paymentUrl) {
        // Open payment URL in a popup
        const popup = window.open(
          data.paymentUrl,
          "GoubbaPay",
          "width=600,height=700,scrollbars=yes"
        );

        if (!popup) {
          setStatusMessage({ type: "error", text: "Popup blocked. Please allow popups for this site." });
          setIsProcessing(false);
          return;
        }

        // Poll for popup closure and confirm payment
        const checkPopup = setInterval(async () => {
          if (popup.closed) {
            clearInterval(checkPopup);

            // Confirm payment status
            const confirmResponse = await fetch("/app/payment/confirm", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                transactionId: data.transactionId,
                orderId: orderId,
              }),
            });

            const confirmData = await confirmResponse.json();

            if (confirmData.success) {
              setStatusMessage({
                type: "success",
                text: `Payment ${confirmData.status} for Order #${orderId}!`
              });
              setOrderId("");
              setAmount("");
            } else {
              setStatusMessage({
                type: "error",
                text: "Failed to confirm payment. Please check transaction status."
              });
            }

            setIsProcessing(false);
          }
        }, 500);
      } else {
        setStatusMessage({
          type: "error",
          text: data.error || "Failed to initiate payment"
        });
        setIsProcessing(false);
      }
    } catch (error) {
      console.error("Payment error:", error);
      setStatusMessage({ type: "error", text: "Failed to connect to payment service" });
      setIsProcessing(false);
    }
  }, [orderId, amount]);

  return (
    <Page
      title="Process Payment - Goubba Pay"
      subtitle="Enter order details to process payment with Goubba"
      primaryAction={{
        content: "Settings",
        onAction: () => navigate("/app/settings"),
      }}
    >
      <BlockStack gap="400">
        {!isConfigured && (
          <Banner tone="warning">
            Goubba Pay is not configured. Please go to Settings to set up your API key.
          </Banner>
        )}

        {statusMessage && (
          <Banner
            tone={statusMessage.type === "success" ? "success" : "critical"}
            onDismiss={() => setStatusMessage(null)}
          >
            {statusMessage.text}
          </Banner>
        )}

        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Payment Details
            </Text>
            <FormLayout>
              <TextField
                label="Order ID"
                value={orderId}
                onChange={setOrderId}
                placeholder="e.g., 1234567890"
                helpText="Enter the Shopify order ID (number only)"
                autoComplete="off"
                disabled={isProcessing}
              />
              <TextField
                label="Amount"
                value={amount}
                onChange={setAmount}
                type="number"
                placeholder="e.g., 99.99"
                helpText="Enter the total amount to charge"
                autoComplete="off"
                disabled={isProcessing}
              />
              <Button
                variant="primary"
                onClick={handlePayWithGoubba}
                loading={isProcessing}
                disabled={!isConfigured || !orderId || !amount}
                size="large"
              >
                {isProcessing ? "Processing..." : "Pay with Goubba"}
              </Button>
            </FormLayout>
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="300">
            <Text as="h3" variant="headingMd">
              How to use:
            </Text>
            <BlockStack gap="200">
              <Text as="p">
                <strong>1.</strong> Go to your Shopify admin and find the order you want to process
              </Text>
              <Text as="p">
                <strong>2.</strong> Copy the Order ID (found in the order details page URL or order number)
              </Text>
              <Text as="p">
                <strong>3.</strong> Enter the Order ID and Amount above
              </Text>
              <Text as="p">
                <strong>4.</strong> Click "Pay with Goubba" - a popup will open
              </Text>
              <Text as="p">
                <strong>5.</strong> Customer completes payment in the popup
              </Text>
              <Text as="p">
                <strong>6.</strong> Popup closes and order is automatically marked as paid in Shopify
              </Text>
            </BlockStack>
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="200">
            <Text as="h3" variant="headingMd">
              Tips:
            </Text>
            <BlockStack gap="100">
              <Text as="p" tone="subdued">
                • Make sure popups are enabled for this site
              </Text>
              <Text as="p" tone="subdued">
                • The amount should match the order total
              </Text>
              <Text as="p" tone="subdued">
                • Use Sandbox environment for testing
              </Text>
              <Text as="p" tone="subdued">
                • Transaction details are saved in the database
              </Text>
            </BlockStack>
          </BlockStack>
        </Card>
      </BlockStack>
    </Page>
  );
}

