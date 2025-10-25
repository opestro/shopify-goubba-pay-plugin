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

    const { transactionId, orderId } = await request.json();

    // Get merchant settings
    const settings = await getGoubbaSettings(shop);

    if (!settings || !settings.enabled) {
      return json({ error: "Goubba Pay is not configured" }, { status: 400 });
    }

    const baseUrl = GOUBBA_API_BASE_URL[settings.environment as "sandbox" | "production"];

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

      return json({
        success: true,
        status: paymentStatus,
        data: data.data,
      }, { headers: corsHeaders });
    }

    return json({ error: "Failed to confirm payment", details: data }, { status: 400, headers: corsHeaders });
  } catch (error) {
    console.error("Goubba API error:", error);
    return json({ error: "Failed to connect to Goubba Pay" }, { status: 500, headers: corsHeaders });
  }
};

