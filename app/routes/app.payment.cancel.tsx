import { type LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { Page, Card, BlockStack, Text, Button } from "@shopify/polaris";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("orderId");

  return { orderId };
};

export default function PaymentCancel() {
  const { orderId } = useLoaderData<typeof loader>();

  return (
    <Page title="Payment Cancelled">
      <Card>
        <BlockStack gap="400">
          <Text as="h2" variant="headingLg">
            Payment Cancelled
          </Text>
          <Text as="p">
            Payment for Order #{orderId} was cancelled.
          </Text>
          <Text as="p">
            You can close this window and try again.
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

