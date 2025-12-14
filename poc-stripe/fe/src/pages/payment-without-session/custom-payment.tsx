import { baseCreateKyRequest, baseGetKyRequest } from "@/api/api";
import { serverUrl, stripePromise } from "@/api/consts";
import { Button } from "@/components/ui/button";
import { useUserStore } from "@/state/state";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { CustomPaymentStatus } from "./custom-payment-status";
import { StripeElementsOptions } from "@stripe/stripe-js";
import Stripe from "stripe";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { getCardProviderImg } from "@/hooks/get-card-provider-img";

export const CustomPayment = () => {
  const userEmail = useUserStore((state) => state.userEmail);

  const query = useQuery({
    queryKey: ["clientSecret"],
    enabled: !!userEmail,
    queryFn: async () => {
      const res = await baseGetKyRequest<{
        client_secret: string;
      }>({
        endpointUrl: `${serverUrl}/users/setup-payment-intent/${userEmail}`,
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
        <StripeElementsContainer clientSecret={query.data.client_secret} />
      </>
    );
  }

  return null;
};

function StripeElementsContainer({ clientSecret }: { clientSecret: string }) {
  const options: StripeElementsOptions = {
    clientSecret: clientSecret,
    appearance: {},
  };

  return (
    <Elements stripe={stripePromise} options={options}>
      <AddPaymentContainer />
    </Elements>
  );
}

const AddPaymentContainer = () => {
  const stripe = useStripe();
  const elements = useElements();
  const userEmail = useUserStore((state) => state.userEmail);

  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return null;
    }

    const { error } = await stripe.confirmSetup({
      elements,
      confirmParams: {
        return_url: "http://localhost:5173/checkout",
      },
    });

    if (error) {
      const message = error.message ? error.message : "An unknown error occurred";
      setErrorMessage(message);
    } else {
      // Your customer will be redirected to your `return_url`. For some payment
      // methods like iDEAL, your customer will be redirected to an intermediate
      // site first to authorize the payment, then redirected to the `return_url`.
    }
  };

  const [paymentMethod, setPaymentMethod] = useState<Stripe.PaymentMethod | null>(null);

  const createPaymentIntentOffSessionMutation = useMutation({
    mutationFn: async (dto: { email: string; paymentMethodId: string }) => {
      const res = await baseCreateKyRequest<{ client_secret: string }>({
        endpointUrl: `${serverUrl}/users/payment-intent-off-session`,
        data: dto,
      });

      return res;
    },
  });

  const handleSubmitPaymentWithSelectedMethod = async () => {
    if (!stripe || !elements || !paymentMethod || !userEmail) {
      return null;
    }

    await createPaymentIntentOffSessionMutation.mutateAsync({
      email: userEmail,
      paymentMethodId: paymentMethod.id,
    });
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      <form onSubmit={handleSubmit} className="flex gap-2 flex-col p-2">
        <h1 className="text-lg">I can save payment method</h1>
        <PaymentElement
          options={{
            fields: {
              billingDetails: {
                address: {
                  country: undefined,
                },
              },
            },
          }}
        />
        <Button disabled={!stripe}>Submit</Button>
        {errorMessage && <div>{errorMessage}</div>}
        <span>
          <CustomPaymentStatus />
        </span>
      </form>
      <div className="flex flex-col gap-2">
        <h1 className="text-lg">Payment Methods</h1>
        <PaymentMethods
          selectPaymentMethod={(paymentMethod) => {
            setPaymentMethod(paymentMethod);
          }}
        />
        <Button
          onClick={handleSubmitPaymentWithSelectedMethod}
          disabled={!paymentMethod}
          variant="default"
        >
          Confirm payment with selected method
        </Button>
      </div>
    </div>
  );
};

const PaymentMethods = ({
  selectPaymentMethod,
}: {
  selectPaymentMethod: (paymentMethod: Stripe.PaymentMethod) => void;
}) => {
  const userEmail = useUserStore((state) => state.userEmail);

  const data = useQuery({
    enabled: !!userEmail,
    queryKey: ["payment-methods", userEmail],
    queryFn: async () => {
      const res = await baseGetKyRequest<Stripe.PaymentMethod[]>({
        endpointUrl: `${serverUrl}/users/payment-methods/${userEmail}`,
      });

      return res;
    },
  });

  const paymentMethods = data?.data?.filter((item) => !!item.card);
  const firstPaymentMethod = paymentMethods?.[0];

  useEffect(() => {
    if (firstPaymentMethod) {
      selectPaymentMethod(firstPaymentMethod);
    }
  }, [firstPaymentMethod, selectPaymentMethod]);

  return (
    <div className="flex flex-col gap-2">
      {data.isLoading && <div>Loading...</div>}
      {data.isError && <div>Error: {data.error.message}</div>}
      {data.isSuccess && (
        <RadioGroup
          className="rounded-md flex flex-col gap-2"
          defaultValue={firstPaymentMethod?.id}
        >
          {paymentMethods?.map((method) => (
            <div key={method.card?.last4} className="flex gap-2 p-2 border rounded-md items-center">
              <RadioGroupItem
                value={method.id}
                id={method.id}
                className="cursor-pointer"
                onClick={() => selectPaymentMethod(method)}
              />

              <div className="flex items-center">
                {getCardProviderImg(method.card?.brand, "h-6")}
              </div>
              <div className="flex flex-col">
                <p className="text-md font-bolder">
                  {method.card?.brand
                    .split("")
                    .map((c, i) => (i == 0 ? c.toUpperCase() : c))
                    .join("")}
                </p>
                <small className="text-xs">
                  {"•••• "}
                  {method.card?.last4}
                </small>
              </div>
            </div>
          ))}
        </RadioGroup>
      )}
    </div>
  );
};
