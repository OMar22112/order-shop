import type { PaymentProvider } from "./types";
import { PaymobProvider } from "./paymob";
import { MockProvider } from "./mock";

export function getPaymentProvider(): PaymentProvider {
  const configured =
    process.env.PAYMOB_SECRET_KEY &&
    process.env.PAYMOB_PUBLIC_KEY &&
    process.env.PAYMOB_INTEGRATION_ID;
  return configured ? new PaymobProvider() : new MockProvider();
}
