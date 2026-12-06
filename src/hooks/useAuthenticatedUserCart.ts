import { useGetUserCartQuery } from "@/app/services/cart";
import CookieService from "@/services/CookieService";

export const useGetAuthenticatedUserCart = (documentId?: string) => {
  const cookiesCartId = CookieService.get("guest_cart");
  const cartId = documentId || cookiesCartId;

  const { data } = useGetUserCartQuery(cartId ?? "", {
    skip: !cartId,
  });
  return data ? data : { data: null };
};
