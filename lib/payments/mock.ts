import type { Order } from "@prisma/client";
import type { PaymentProvider } from "./types";

export class MockProvider implements PaymentProvider {
  readonly name = "mock" as const;

  async createPayment(order: Order): Promise<{ redirectUrl: string }> {
    // An internal simulator page stands in for the Paymob checkout iframe.
    return { redirectUrl: `/checkout/mock-payment?order=${order.id}` };
  }
}
