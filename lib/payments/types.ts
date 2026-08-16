import type { Order } from "@prisma/client";

/**
 * Card payment abstraction. Paymob is the real implementation; MockProvider
 * activates automatically in dev when Paymob keys are absent so the whole
 * checkout flow remains testable end to end.
 */
export interface PaymentProvider {
  readonly name: "paymob" | "mock";
  /** Creates a payment for the order and returns where to send the customer. */
  createPayment(order: Order): Promise<{ redirectUrl: string }>;
}
