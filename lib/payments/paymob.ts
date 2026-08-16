import { createHmac } from "crypto";
import type { Order } from "@prisma/client";
import type { PaymentProvider } from "./types";
import { prisma } from "../db";

const BASE = "https://accept.paymob.com";

/**
 * Paymob "Intention" (unified checkout) integration.
 * Docs: https://developers.paymob.com — Egypt, card payments.
 */
export class PaymobProvider implements PaymentProvider {
  readonly name = "paymob" as const;

  async createPayment(order: Order): Promise<{ redirectUrl: string }> {
    const secretKey = process.env.PAYMOB_SECRET_KEY!;
    const publicKey = process.env.PAYMOB_PUBLIC_KEY!;
    const integrationId = Number(process.env.PAYMOB_INTEGRATION_ID);

    const res = await fetch(`${BASE}/v1/intention/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${secretKey}`,
      },
      body: JSON.stringify({
        amount: order.total * 100, // piasters
        currency: "EGP",
        payment_methods: [integrationId],
        special_reference: order.orderNumber,
        items: [
          {
            name: `Order ${order.orderNumber}`,
            amount: order.total * 100,
            quantity: 1,
          },
        ],
        billing_data: {
          first_name: order.customerName.split(" ")[0] || "Customer",
          last_name: order.customerName.split(" ").slice(1).join(" ") || "-",
          phone_number: `+2${order.phone}`,
          email: order.email || "customer@example.com",
          country: "EG",
          state: order.governorate,
          city: order.governorate,
          street: order.address.slice(0, 100),
          building: "-",
          floor: "-",
          apartment: "-",
        },
        redirection_url: `${process.env.NEXT_PUBLIC_SITE_URL}/order/${order.id}`,
        notification_url: `${process.env.NEXT_PUBLIC_SITE_URL}/api/payments/paymob/webhook`,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Paymob intention failed (${res.status}): ${body.slice(0, 300)}`);
    }
    const data = (await res.json()) as { client_secret: string; intention_order_id?: number };

    if (data.intention_order_id) {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymobOrderId: String(data.intention_order_id) },
      });
    }

    return {
      redirectUrl: `${BASE}/unifiedcheckout/?publicKey=${publicKey}&clientSecret=${data.client_secret}`,
    };
  }
}

/**
 * Verifies Paymob's transaction-processed webhook HMAC: the documented field
 * list, lexicographically ordered, concatenated and HMAC-SHA512 signed.
 */
export function verifyPaymobHmac(obj: Record<string, unknown>, received: string): boolean {
  const hmacSecret = process.env.PAYMOB_HMAC_SECRET;
  if (!hmacSecret) return false;

  const get = (path: string): string => {
    const parts = path.split(".");
    let cur: unknown = obj;
    for (const p of parts) {
      if (cur && typeof cur === "object" && p in (cur as Record<string, unknown>)) {
        cur = (cur as Record<string, unknown>)[p];
      } else return "";
    }
    if (cur === true) return "true";
    if (cur === false) return "false";
    return cur === null || cur === undefined ? "" : String(cur);
  };

  const fields = [
    "amount_cents",
    "created_at",
    "currency",
    "error_occured",
    "has_parent_transaction",
    "id",
    "integration_id",
    "is_3d_secure",
    "is_auth",
    "is_capture",
    "is_refunded",
    "is_standalone_payment",
    "is_voided",
    "order.id",
    "owner",
    "pending",
    "source_data.pan",
    "source_data.sub_type",
    "source_data.type",
    "success",
  ];
  const concatenated = fields.map(get).join("");
  const computed = createHmac("sha512", hmacSecret).update(concatenated).digest("hex");
  return computed === received;
}
