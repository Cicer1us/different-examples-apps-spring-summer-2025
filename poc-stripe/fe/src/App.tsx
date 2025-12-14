import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { useState } from "react";
import { createBrowserRouter, Link, Outlet, RouterProvider, useNavigate } from "react-router";
import { useUserStore } from "./state/state";
import { PaymentWithSession } from "./pages/payment-with-session/payment-with-session";
import { CustomPayment } from "./pages/payment-without-session/custom-payment";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppContent />,
    children: [
      //public route
      {
        path: "auth",
        element: <UserAuth />,
      },

      //private route
      {
        path: "/",
        element: <PrivateWrapper />,
        children: [
          {
            path: "/",
            element: <Home />,
          },
          {
            path: "checkout_session",
            element: <PaymentWithSession />,
          },
          {
            path: "checkout",
            element: <CustomPayment />,
          },
        ],
      },
    ],
  },
]);

function Header() {
  const userEmail = useUserStore((state) => state.userEmail);
  const removeUserEmail = useUserStore((state) => state.removeUserEmail);

  return (
    <div className="container mx-auto">
      <div className="flex gap-2 items-center justify-center p-2">
        {userEmail && <Link to={"/"}>Home</Link>}

        {!userEmail && <Link to={"/auth"}>Auth</Link>}

        {userEmail && (
          <div className="flex gap-2 items-center">
            <Link to={"/checkout_session"}>Checkout with session</Link>
            <Link to={"/checkout"}>Checkout without session</Link>

            <Button
              variant={"destructive"}
              onClick={() => {
                removeUserEmail();
              }}
            >
              Logout
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function App() {
  return <RouterProvider router={router} />;
}

function AppContent() {
  return (
    <QueryClientProvider client={queryClient}>
      <Header />
      <Outlet />
    </QueryClientProvider>
  );
}

function PrivateWrapper() {
  const userEmail = useUserStore((state) => state.userEmail);
  const navigate = useNavigate();

  if (!userEmail) {
    navigate("/auth");
  }

  return (
    <>
      <Outlet />
    </>
  );
}

function UserAuth() {
  const [email, setEmail] = useState("");
  const handleEmailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
  };

  const setUserEmail = useUserStore((state) => state.setUserEmail);
  const userEmail = useUserStore((state) => state.userEmail);
  const navigate = useNavigate();

  return (
    <div className="container mx-auto grid min-h-full place-content-center">
      <h1 className="text-lg">Login to checkout</h1>

      <div className="gap-2 flex flex-col max-w-lg">
        <div className="flex gap-2">
          <Input
            onChange={handleEmailChange}
            value={email}
            placeholder="email"
            type="email"
            autoComplete="email"
          />
          <Button
            variant={"default"}
            onClick={() => {
              setUserEmail(email);
              navigate("/");
            }}
          >
            Save
          </Button>
        </div>
        {userEmail && (
          <div className="flex gap-2">
            <p>{userEmail}</p>
            <Button
              variant={"destructive"}
              onClick={() => {
                setUserEmail("");
              }}
            >
              Remove
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function Home() {
  return (
    <div className="container mx-auto">
      <h1 className="text-lg">Home</h1>
    </div>
  );
}

export default App;
