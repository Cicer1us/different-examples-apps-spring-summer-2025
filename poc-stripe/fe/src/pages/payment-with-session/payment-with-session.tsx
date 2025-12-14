import { baseGetKyRequest } from "@/api/api";
import { serverUrl, stripePromise } from "@/api/consts";
import { Button } from "@/components/ui/button";
import PaymentStatus from "@/pages/payment-with-session/payment-status";
import { useUserStore } from "@/state/state";
import { useStripe, useElements, PaymentElement } from "@stripe/react-stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export function PaymentWithSession() {
  const userEmail = useUserStore((state) => state.userEmail);

  const query = useQuery({
    queryKey: ["clientSecretAnsSession"],
    enabled: !!userEmail,
    queryFn: async () => {
      const res = await baseGetKyRequest<{
        client_secret: string;
        customer_session_client_secret: string;
      }>({
        endpointUrl: `${serverUrl}/users/payment-intent-and-customer-session/${userEmail}`,
      });

      return res;
    },
  });
  if (query.isLoading) {
    return <div>Loading...</div>;
  }

  if (query.isError) {
    return <div>Error: {query.error.message}</div>;
  }

  if (query.isSuccess) {
    return (
      <>
        <StripeElementsContainer
          clientSecret={query.data.client_secret}
          customerSession={query.data.customer_session_client_secret}
        />
      </>
    );
  }

  return null;
}

function StripeElementsContainer({
  clientSecret,
  customerSession,
}: {
  clientSecret: string;
  customerSession: string;
}) {
  const options = {
    clientSecret: clientSecret,
    customerSessionClientSecret: customerSession,
    appearance: {},
  };

  return (
    <Elements stripe={stripePromise} options={options}>
      <PaymentContainer />
    </Elements>
  );
}

function PaymentContainer() {
  const stripe = useStripe();
  const elements = useElements();

  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: "http://localhost:5173/checkout_session",
      },
    });

    if (error) {
      const message = error.message ? error.message : "Unknown error";
      setErrorMessage(message);
    } else {
      // Your customer will be redirected to your `return_url`. For some payment
      // methods like iDEAL, your customer will be redirected to an intermediate
      // site first to authorize the payment, then redirected to the `return_url`.
    }
  };

  return (
    <div className="flex flex-col gap-4 py-2">
      <div className="grid grid-cols-2 gap-2">
        <div className="flex gap-2 flex-col">
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <PaymentElement />
            <div className="flex justify-end">
              <Button disabled={!stripe} type="submit">
                Submit
              </Button>
            </div>
            {errorMessage && <div>{errorMessage}</div>}
          </form>

          <PaymentStatus />
        </div>
      </div>
    </div>
  );
}
