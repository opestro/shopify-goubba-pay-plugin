import { type LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { Page, Card, BlockStack, Text, Button } from "@shopify/polaris";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("orderId");

  return { orderId };
};

export default function PaymentSuccess() {
  const { orderId } = useLoaderData<typeof loader>();

  return (
    <Page title="Payment Successful">
      <Card>
        <BlockStack gap="400">
          <Text as="h2" variant="headingLg">
            Payment Completed Successfully! 🎉
          </Text>
          <Text as="p">
            Order #{orderId} has been paid successfully via Goubba Pay.
          </Text>
          <Text as="p">
            You can close this window and return to your store.
          </Text>
          <Button
            onClick={() => {
              if (window.opener) {
                window.close();
              }
            }}
          >
            Close Window
          </Button>
        </BlockStack>
      </Card>
    </Page>
  );
}

