import axiosInstance from "@/api/axios.config";
import { toaster } from "@/components/ui/toaster";
import type { ICart } from "@/interfaces";
import CookieService from "@/services/CookieService";
import uuid from "react-uuid";

export const logoutHandler = () => {
  CookieService.remove("jwt");
  window.location.reload();
};

export const getGuestCart = async (documentId?: string) => {
  const cookiesCartId = CookieService.get("guest_cart");
  if (!cookiesCartId && !documentId) return null;

  try {
    const { data } = await axiosInstance.get(
      `carts/${documentId || cookiesCartId}?populate=cart_items&populate=cart_items.product&populate=cart_items.product.thumbnail`,
    );
    const cartData = data.data?.length ? data.data[0] : data.data;
    return cartData;
  } catch (error: any) {
    return error.response?.data?.message || "Failed to fetch cart";
  }
};

export const newSessionId = () => {
  const newUuid = uuid();
  CookieService.set("guest_session", `guest-${newUuid}`);
  return `guest-${newUuid}`;
};

export const createGuestCart = async (userId?: string) => {
  const guestSessionId = newSessionId();

  const { data: newCart } = await axiosInstance.post("carts", {
    data: {
      sessionId: guestSessionId,
      user: userId ?? undefined,
    },
  });
  if (!userId) CookieService.set("guest_cart", newCart?.data?.documentId || "");
  return newCart;
};

export const removeFromCart = (documentId: string, cartItems: ICart) => {
  const productToRemove = cartItems.cart_items.find(
    (cartItem) => cartItem.documentId === documentId,
  );

  if (productToRemove) {
    toaster.create({
      title: "Removed Successfully",
      type: "success",
      duration: 2000,
      closable: true,
    });

    const updatedCartItems = cartItems.cart_items.filter(
      (cartItem) => cartItem.documentId !== documentId,
    );

    const totalDiscount =
      cartItems.totalDiscount -
      productToRemove.totalPrice * (productToRemove.discount / 100);
    console.log("cartCost: ", cartItems.cartCost);
    const cartCost =
      cartItems.cartCost -
      productToRemove.totalPrice * (1 - productToRemove.discount / 100);

    const updatedCart = {
      cart_items: updatedCartItems,
      cartCost: productToRemove.active ? cartCost : cartItems.cartCost,
      totalQuantity: (cartItems.totalQuantity -= productToRemove.quantity),
      selectedQuantity: productToRemove.active
        ? (cartItems.selectedQuantity -= productToRemove.quantity)
        : cartItems.selectedQuantity,
      totalDiscount: productToRemove.active ? totalDiscount : cartItems.totalDiscount,
    };

    console.log(updatedCart);

    return updatedCart;
  }

  return cartItems;
};
export const updateCartItemQuantity = (
  documentId: string,
  updatedQuantity: number,
  cartItems: ICart,
) => {
  const productToUpdate = cartItems.cart_items.find(
    (cartItem) => cartItem.documentId === documentId,
  );

  if (productToUpdate) {
    toaster.create({
      title: "Quantity is Updated successfully",
      type: "success",
      duration: 2000,
      closable: true,
    });

    const updatedCartItems = cartItems.cart_items.map((cartItem) => ({
      documentId: cartItem.documentId,
      product: cartItem.product,
      discount: cartItem.discount,
      active: cartItem.active,
      quantity:
        cartItem.documentId === documentId
          ? updatedQuantity
          : cartItem.quantity,
      totalPrice:
        (cartItem.documentId === documentId
          ? updatedQuantity
          : cartItem.quantity) * cartItem.product.price,
    }));

    const totalDiscount = updatedCartItems.reduce(
      (total, item) =>
        !item.active ? total : total + item.totalPrice * (item.discount / 100),
      0,
    );

    return {
      cart_items: updatedCartItems,
      totalQuantity: updatedCartItems.reduce(
        (total, item) => total + item.quantity,
        0,
      ),
      selectedQuantity: updatedCartItems.reduce(
        (total, item) => (!item.active ? total : total + item.quantity),
        0,
      ),
      totalDiscount,
      cartCost:
        updatedCartItems.reduce(
          (total, item) => (!item.active ? total : total + item.totalPrice),
          0,
        ) - totalDiscount,
    };
  }

  return cartItems;
};
export const setActiveCartItem = (
  documentId: string,
  active: boolean,
  cartItems: ICart,
) => {
  const cartItemToUpdate = cartItems.cart_items.find(
    (cartItem) => cartItem.documentId === documentId,
  );

  if (cartItemToUpdate) {
    const updatedCartItems = cartItems.cart_items.map((cartItem) => ({
      documentId: cartItem.documentId,
      product: cartItem.product,
      discount: cartItem.discount,
      active: cartItem.documentId === documentId ? active : cartItem.active,
      quantity: cartItem.quantity,
      totalPrice: cartItem.totalPrice,
    }));

    const totalDiscount = updatedCartItems.reduce(
      (total, item) =>
        !item.active ? total : total + item.totalPrice * (item.discount / 100),
      0,
    );

    return {
      cart_items: updatedCartItems,
      totalQuantity: cartItems.totalQuantity,
      selectedQuantity: updatedCartItems.reduce(
        (total, item) => (!item.active ? total : total + item.quantity),
        0,
      ),
      totalDiscount,
      cartCost:
        updatedCartItems.reduce(
          (total, item) => (!item.active ? total : total + item.totalPrice),
          0,
        ) - totalDiscount,
    };
  }

  return cartItems;
};
