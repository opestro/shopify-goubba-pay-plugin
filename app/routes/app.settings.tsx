import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from "@remix-run/node";
import { useActionData, useLoaderData, useSubmit } from "@remix-run/react";
import {
  Card,
  FormLayout,
  Page,
  TextField,
  Select,
  BlockStack,
  Banner,
  Button,
} from "@shopify/polaris";
import { useState, useCallback } from "react";
import { authenticate } from "../shopify.server";
import { upsertGoubbaSettings, getGoubbaSettings } from "../models/goubbaMerchantSettings.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const settings = await getGoubbaSettings(session.shop);

  return json({
    settings: settings || { apiKey: "", environment: "sandbox", enabled: false },
  });
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();

  const apiKey = formData.get("apiKey") as string;
  const environment = formData.get("environment") as "production" | "sandbox";
  const enabled = formData.get("enabled") === "true";

  try {
    await upsertGoubbaSettings({
      shop: session.shop,
      apiKey,
      environment,
      enabled,
    });

    return json({ success: true, message: "Settings saved successfully!" });
  } catch (error) {
    return json({ success: false, message: "Failed to save settings" }, { status: 500 });
  }
};

export default function Settings() {
  const { settings } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const submit = useSubmit();

  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [environment, setEnvironment] = useState(settings.environment);
  const [enabled, setEnabled] = useState(settings.enabled);

  const handleSubmit = useCallback(() => {
    const formData = new FormData();
    formData.append("apiKey", apiKey);
    formData.append("environment", environment);
    formData.append("enabled", enabled.toString());
    submit(formData, { method: "post" });
  }, [apiKey, environment, enabled, submit]);

  return (
    <Page
      title="Goubba Pay Settings"
      primaryAction={{
        content: "Save",
        onAction: handleSubmit,
      }}
    >
      <BlockStack gap="400">
        {actionData?.success && (
          <Banner tone="success" onDismiss={() => {}}>
            {actionData.message}
          </Banner>
        )}
        {actionData?.success === false && (
          <Banner tone="critical" onDismiss={() => {}}>
            {actionData.message}
          </Banner>
        )}

        <Card>
          <BlockStack gap="400">
            <FormLayout>
              <TextField
                label="Goubba API Key"
                value={apiKey}
                onChange={setApiKey}
                autoComplete="off"
                helpText="Enter your Goubba Pay API key from your merchant dashboard"
              />

              <Select
                label="Environment"
                options={[
                  { label: "Sandbox", value: "sandbox" },
                  { label: "Production", value: "production" },
                ]}
                value={environment}
                onChange={setEnvironment}
              />

              <Select
                label="Status"
                options={[
                  { label: "Enabled", value: "true" },
                  { label: "Disabled", value: "false" },
                ]}
                value={enabled.toString()}
                onChange={(value) => setEnabled(value === "true")}
              />
            </FormLayout>
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="200">
            <p style={{ fontWeight: "bold" }}>How it works:</p>
            <p>1. Customers select Goubba Pay at checkout</p>
            <p>2. A popup opens with the Goubba Pay checkout page</p>
            <p>3. After successful payment, the popup closes automatically</p>
            <p>4. The order is marked as paid in Shopify</p>
          </BlockStack>
        </Card>
      </BlockStack>
    </Page>
  );
}

