import { json, type ActionFunctionArgs } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import { getGoubbaSettings } from "../models/goubbaMerchantSettings.server";
import prisma from "../db.server";

const GOUBBA_API_BASE_URL = {
  sandbox: "https://stage.admin.goubba.com/api/v1",
  production: "https://api.goubba.com/api/v1",
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const { orderId, amount } = await request.json();

  // Get merchant settings
  const settings = await getGoubbaSettings(session.shop);

  if (!settings || !settings.enabled) {
    return json({ error: "Goubba Pay is not configured or enabled" }, { status: 400 });
  }

  const baseUrl = GOUBBA_API_BASE_URL[settings.environment as "sandbox" | "production"];
  const appUrl = new URL(request.url).origin;

  try {
    // Call Goubba API to initiate checkout
    const response = await fetch(`${baseUrl}/business/checkout/initiate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": settings.apiKey,
      },
      body: JSON.stringify({
        order_id: orderId,
        callback_url: `${appUrl}/app/payment/success?orderId=${orderId}`,
        cancel_url: `${appUrl}/app/payment/cancel?orderId=${orderId}`,
        amount: amount,
      }),
    });

    const data = await response.json();

    if (data.status === "success" && data.data?.transaction) {
      // Save transaction to database
      await prisma.goubaPaymentTransaction.create({
        data: {
          shop: session.shop,
          orderId: orderId,
          transactionId: data.data.transaction.id,
          amount: amount,
          status: "pending",
          goubaResponse: JSON.stringify(data),
        },
      });

      return json({
        success: true,
        paymentUrl: data.data.link,
        transactionId: data.data.transaction.id,
      });
    }

    return json({ error: "Failed to initiate payment", details: data }, { status: 400 });
  } catch (error) {
    console.error("Goubba API error:", error);
    return json({ error: "Failed to connect to Goubba Pay" }, { status: 500 });
  }
};

