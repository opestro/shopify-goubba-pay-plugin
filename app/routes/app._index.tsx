import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, useNavigate } from "@remix-run/react";
import {
  Page,
  Layout,
  Text,
  Card,
  Button,
  BlockStack,
  List,
  InlineStack,
  Banner,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import { getGoubbaSettings } from "../models/goubbaMerchantSettings.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const settings = await getGoubbaSettings(session.shop);

  return json({
    isConfigured: settings?.enabled || false,
    hasApiKey: !!settings?.apiKey,
  });
};

export default function Index() {
  const { isConfigured, hasApiKey } = useLoaderData<typeof loader>();
  const navigate = useNavigate();

  return (
    <Page title="Goubba Pay - Payment Integration">
      <BlockStack gap="500">
        {!isConfigured && (
          <Banner
            tone="warning"
            title="Setup Required"
            action={{
              content: "Configure Now",
              onAction: () => navigate("/app/settings"),
            }}
          >
            Please configure your Goubba Pay API key in Settings to start accepting payments.
          </Banner>
        )}

        {isConfigured && (
          <Banner tone="success" title="Active">
            Goubba Pay is configured and ready to accept payments.
          </Banner>
        )}

        <Layout>
          <Layout.Section>
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingLg">
                  Welcome to Goubba Pay
                </Text>
                <Text as="p" variant="bodyMd">
                  Accept payments seamlessly with Goubba Pay - a secure payment gateway
                  designed for fast and frictionless checkout experiences.
                </Text>
                <InlineStack gap="300">
                  {!hasApiKey ? (
                    <Button variant="primary" onClick={() => navigate("/app/settings")}>
                      Get Started - Configure Settings
                    </Button>
                  ) : (
                    <Button variant="primary" onClick={() => navigate("/app/orders")}>
                      Manage Orders
                    </Button>
                  )}
                </InlineStack>
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">
                  How It Works
                </Text>
                <List type="number">
                  <List.Item>
                    Configure your Goubba API key in Settings
                  </List.Item>
                  <List.Item>
                    Navigate to Orders to see pending payments
                  </List.Item>
                  <List.Item>
                    Click "Pay with Goubba" for any order
                  </List.Item>
                  <List.Item>
                    A popup opens with the secure Goubba checkout page
                  </List.Item>
                  <List.Item>
                    Customer completes payment using Goubba Wallet or Gift Card
                  </List.Item>
                  <List.Item>
                    Popup closes automatically and order is marked as paid
                  </List.Item>
                </List>
              </BlockStack>
            </Card>
          </Layout.Section>

          <Layout.Section variant="oneThird">
            <BlockStack gap="400">
              <Card>
                <BlockStack gap="300">
                  <Text as="h2" variant="headingMd">
                    Features
                  </Text>
                  <List>
                    <List.Item>Secure payment processing</List.Item>
                    <List.Item>Popup-based checkout (no redirect)</List.Item>
                    <List.Item>Real-time transaction tracking</List.Item>
                    <List.Item>Sandbox and Production environments</List.Item>
                    <List.Item>Automatic order status updates</List.Item>
                  </List>
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="300">
                  <Text as="h2" variant="headingMd">
                    Quick Links
                  </Text>
                  <BlockStack gap="200">
                    <Button onClick={() => navigate("/app/settings")} fullWidth>
                      Settings
                    </Button>
                    <Button onClick={() => navigate("/app/orders")} fullWidth>
                      Orders
                    </Button>
                  </BlockStack>
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="200">
                  <Text as="h2" variant="headingMd">
                    Need Help?
                  </Text>
                  <Text as="p" variant="bodyMd">
                    Check the SETUP_GUIDE.md file in your project directory for detailed
                    instructions and troubleshooting tips.
                  </Text>
                </BlockStack>
              </Card>
            </BlockStack>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
