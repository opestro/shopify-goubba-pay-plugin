import prisma from "../db.server";

export async function upsertGoubbaSettings({
  shop,
  apiKey,
  environment,
  enabled,
}: {
  shop: string;
  apiKey: string;
  environment: "production" | "sandbox";
  enabled: boolean;
}) {
  return prisma.goubbaMerchantSettings.upsert({
    create: {
      shop,
      apiKey,
      environment,
      enabled,
    },
    update: {
      apiKey,
      environment,
      enabled,
    },
    where: { shop },
  });
}

export async function getGoubbaSettings(shop: string) {
  return prisma.goubbaMerchantSettings.findUnique({ where: { shop } });
}

export async function deleteGoubbaSettings(shop: string) {
  return prisma.goubbaMerchantSettings.delete({ where: { shop } });
}
