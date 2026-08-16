import nodemailer from "nodemailer";
import type { Order, OrderItem } from "@prisma/client";

/**
 * Real SMTP when configured; otherwise a JSON transport that logs the message
 * to the server console so the dev flow is fully observable without an inbox.
 */
function makeTransport() {
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return nodemailer.createTransport({ jsonTransport: true });
}

export async function sendOrderConfirmation(
  order: Order & { items: OrderItem[] }
): Promise<void> {
  if (!order.email) return;
  const transport = makeTransport();
  const lines = order.items
    .map((i) => {
      const name = JSON.parse(i.nameSnapshot) as { ar: string; en: string };
      const pers = i.personalizationText ? ` — “${i.personalizationText}”` : "";
      return `• ${name.en} / ${name.ar} × ${i.quantity}${pers} — EGP ${i.priceSnapshot * i.quantity}`;
    })
    .join("\n");

  const text = [
    `شكراً لطلبك من نقش سيوة! / Thank you for your order from Naqsh Siwa!`,
    ``,
    `Order ${order.orderNumber}`,
    ``,
    lines,
    ``,
    `Subtotal: EGP ${order.subtotal}`,
    order.discount > 0 ? `Discount: -EGP ${order.discount}` : "",
    `Shipping: EGP ${order.shipping}`,
    `Total: EGP ${order.total}`,
    ``,
    `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
    `We will contact you on ${order.phone} to confirm.`,
    `سنتواصل معك على ${order.phone} لتأكيد الطلب.`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const info = await transport.sendMail({
      from: process.env.MAIL_FROM ?? "Naqsh Siwa <no-reply@localhost>",
      to: order.email,
      subject: `Order ${order.orderNumber} — نقش سيوة | Naqsh Siwa`,
      text,
    });
    if ("message" in info && typeof info.message === "string") {
      console.log("[mail:mock]", info.message);
    }
  } catch (err) {
    // Never fail an order because the confirmation email failed.
    console.error("[mail] failed to send confirmation:", err);
  }
}
