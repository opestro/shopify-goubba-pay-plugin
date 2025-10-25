import { json, type ActionFunctionArgs } from "@remix-run/node";
import { getGoubbaSettings } from "../models/goubbaMerchantSettings.server";
import prisma from "../db.server";

const GOUBBA_API_BASE_URL = {
  sandbox: "https://stage.admin.goubba.com/api/v1",
  production: "https://api.goubba.com/api/v1",
};

// CORS headers for checkout extensions
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// Handle GET/OPTIONS requests for CORS preflight
export const loader = async ({ request }: ActionFunctionArgs) => {
  return new Response(null, {
    status: 204,
    headers: corsHeaders,
  });
};

// Public API route accessible from checkout
export const action = async ({ request }: ActionFunctionArgs) => {
  // Handle OPTIONS for CORS preflight
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  try {
    // Get shop from request
    const url = new URL(request.url);
    const shop = url.hostname.split('.')[0] + '.myshopify.com';

    const { orderId, amount } = await request.json();

    // Get merchant settings
    const settings = await getGoubbaSettings(shop);

    if (!settings || !settings.enabled) {
      return json({ error: "Goubba Pay is not configured or enabled" }, { status: 400 });
    }

    const baseUrl = GOUBBA_API_BASE_URL[settings.environment as "sandbox" | "production"];
    const appUrl = new URL(request.url).origin;

    // Call Goubba API to initiate checkout
    const response = await fetch(`${baseUrl}/business/checkout/initiate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": settings.apiKey,
      },
      body: JSON.stringify({
        order_id: orderId,
        callback_url: `${appUrl}/api/payment/success?orderId=${orderId}`,
        cancel_url: `${appUrl}/api/payment/cancel?orderId=${orderId}`,
        amount: amount,
      }),
    });

    const data = await response.json();

    if (data.status === "success" && data.data?.transaction) {
      // Save transaction to database
      await prisma.goubaPaymentTransaction.create({
        data: {
          shop: shop,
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
      }, { headers: corsHeaders });
    }

    return json({ error: "Failed to initiate payment", details: data }, { status: 400, headers: corsHeaders });
  } catch (error) {
    console.error("Goubba API error:", error);
    return json({ error: "Failed to connect to Goubba Pay" }, { status: 500, headers: corsHeaders });
  }
};

