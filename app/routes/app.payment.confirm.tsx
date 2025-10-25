import { json, type ActionFunctionArgs } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import { getGoubbaSettings } from "../models/goubbaMerchantSettings.server";
import prisma from "../db.server";

const GOUBBA_API_BASE_URL = {
  sandbox: "https://stage.admin.goubba.com/api/v1",
  production: "https://api.goubba.com/api/v1",
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session, admin } = await authenticate.admin(request);
  const { transactionId, orderId } = await request.json();

  // Get merchant settings
  const settings = await getGoubbaSettings(session.shop);

  if (!settings || !settings.enabled) {
    return json({ error: "Goubba Pay is not configured" }, { status: 400 });
  }

  const baseUrl = GOUBBA_API_BASE_URL[settings.environment as "sandbox" | "production"];

  try {
    // Confirm payment status with Goubba API
    const response = await fetch(`${baseUrl}/business/checkout/confirm/${transactionId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": settings.apiKey,
      },
      body: "",
    });

    const data = await response.json();

    if (data.status === "success") {
      const paymentStatus = data.data.status;

      // Update transaction in database
      await prisma.goubaPaymentTransaction.update({
        where: { transactionId },
        data: {
          status: paymentStatus,
          goubaResponse: JSON.stringify(data),
        },
      });

      // If payment is successful, mark the order as paid in Shopify
      if (paymentStatus === "completed" || paymentStatus === "success") {
        try {
          // Get order details
          const orderResponse = await admin.graphql(
            `#graphql
            query getOrder($id: ID!) {
              order(id: $id) {
                id
                name
                totalPriceSet {
                  shopMoney {
                    amount
                    currencyCode
                  }
                }
              }
            }`,
            {
              variables: {
                id: `gid://shopify/Order/${orderId}`,
              },
            }
          );

          const orderData = await orderResponse.json();

          // Create a transaction to mark order as paid
          if (orderData.data?.order) {
            await admin.graphql(
              `#graphql
              mutation orderMarkAsPaid($input: OrderMarkAsPaidInput!) {
                orderMarkAsPaid(input: $input) {
                  order {
                    id
                  }
                  userErrors {
                    field
                    message
                  }
                }
              }`,
              {
                variables: {
                  input: {
                    id: `gid://shopify/Order/${orderId}`,
                  },
                },
              }
            );
          }
        } catch (shopifyError) {
          console.error("Shopify order update error:", shopifyError);
        }
      }

      return json({
        success: true,
        status: paymentStatus,
        data: data.data,
      });
    }

    return json({ error: "Failed to confirm payment", details: data }, { status: 400 });
  } catch (error) {
    console.error("Goubba API error:", error);
    return json({ error: "Failed to connect to Goubba Pay" }, { status: 500 });
  }
};

