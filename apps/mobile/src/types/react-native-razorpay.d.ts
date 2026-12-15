declare module 'react-native-razorpay' {
  type CheckoutOptions = {
    key: string;
    order_id: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    timeout: number;
    prefill: { email?: string; name?: string };
    theme: { color: string };
  };

  const RazorpayCheckout: { open: (options: CheckoutOptions) => Promise<unknown> };
  export default RazorpayCheckout;
}
