import { CartView } from "@/components/cart/cart-view";
import { useTitle } from "@/hooks/use-title";
import { useMessages } from "@/i18n/messages";

export function Component() {
  const t = useMessages();
  useTitle(t.cart.title);
  return (
    <>
      <h1 className="border-b border-rule px-4 py-5 text-2xl font-bold sm:px-6">{t.cart.title}</h1>
      <CartView />
    </>
  );
}
