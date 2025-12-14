import { loadStripe } from "@stripe/stripe-js";

export const serverUrl = import.meta.env.VITE_SERVER_URL;
export const stripePromise = loadStripe(import.meta.env.VITE_PUBLIC_STRIPE_PUBLISHABLE_KEY);
