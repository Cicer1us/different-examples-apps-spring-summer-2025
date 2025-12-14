import Amex from "@/assets/amex.svg";
import Diners from "@/assets/diners.svg";
import Discover from "@/assets/discover.svg";
import Mastercard from "@/assets/mastercard.svg";
import Visa from "@/assets/visa.svg";
import { cn } from "@/lib/utils";

export const getCardProviderImg = (cardProvider?: string, className?: string) => {
  const classNames = cn("h-6 outline-none", className);

  switch (cardProvider?.toLocaleLowerCase()) {
    case "visa":
      return <img src={Visa} className={classNames} />;
    case "mastercard":
      return <img src={Mastercard} className={classNames} />;
    case "american-express":
      return <img src={Amex} className={classNames} />;
    case "diners-club":
      return <img src={Diners} className={classNames} />;
    case "discover":
      return <img src={Discover} className={classNames} />;
    default:
      return <img src={Mastercard} className={classNames} />;
  }
};
