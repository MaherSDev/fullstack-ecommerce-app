import { Button } from "@chakra-ui/react";
import { getGuestCart } from "@/utils";
import {
  useCreateCartItemMutation,
  useUpdateCartItemMutation,
} from "@/app/services/cartItem";
import { useCreateCartMutation } from "@/app/services/cart";
import type { IApiCartItem, IProduct } from "@/interfaces";
import { onOpenCartDrawerAction } from "@/app/features/globalSlice";
import { useDispatch, useSelector } from "react-redux";
import { setCartFromServer } from "@/app/features/cartSlice";
import { toaster } from "./toaster";
import { FaCartPlus } from "react-icons/fa";
import { selectUser } from "@/app/features/userSlice";

interface IProps {
  product: IProduct;
  quantity?: number;
}

const AddToCartButton = ({ product, quantity = 1 }: IProps) => {
  const dispatch = useDispatch();
  const { user } = useSelector(selectUser);
  const [createCartItem] = useCreateCartItemMutation();
  const [updateCartItem] = useUpdateCartItemMutation();
  const [createCart] = useCreateCartMutation();

  const createCartItemHandler = async (cartId: number, quantity: number) => {
    try {
      const payload = {
        product,
        quantity,
        price: product.price,
        discount: product.discount,
        cart: cartId,
      };

      const { data } = await createCartItem({
        body: payload,
      });
      return { ...data.data, product };
    } catch (error) {
      console.error(error);
      return "failed to Create Cart Item";
    }
  };

  const updateCartItemHandler = async (
    cartItem: IApiCartItem,
    quantity: number,
  ) => {
    try {
      const newQuantity = quantity + cartItem.quantity;

      const payload = {
        quantity: newQuantity,
      };
      const { data } = await updateCartItem({
        documentId: cartItem.documentId,
        body: payload,
      });

      return { ...data.data, product };
    } catch (error) {
      console.error(error);
      return "failed to Update Cart Item";
    }
  };

  const cartHandler = async () => {
    if (!product) return;

    try {
      const cartData = await getGuestCart(user?.cart?.documentId);

      if (!cartData) {
        const { data: newCart } = await createCart(user?.id);
        const newCartItem = await createCartItemHandler(
          newCart?.data?.id,
          quantity,
        );
        dispatch(setCartFromServer([newCartItem]));
        dispatch(onOpenCartDrawerAction());

        return;
      }

      const existCartItem = cartData.cart_items?.find(
        (item: IApiCartItem) => item.product.documentId === product.documentId,
      );

      if (existCartItem) {
        dispatch(onOpenCartDrawerAction());
        const data = await updateCartItemHandler(existCartItem, quantity);

        if (!data) return;

        const newCartItems = cartData.cart_items.map((item: IApiCartItem) =>
          item.product.documentId === product.documentId ? data : item,
        );

        dispatch(setCartFromServer(newCartItems));

        toaster.create({
          title: "This Product is Added to Your Cart successfully",
          type: "success",
          duration: 2000,
          closable: true,
        });
        return;
      }

      dispatch(onOpenCartDrawerAction());

      const newCartItem = await createCartItemHandler(cartData.id, quantity);
      const newCartItems = [...(cartData.cart_items ?? []), newCartItem];

      dispatch(setCartFromServer(newCartItems));

      toaster.create({
        title: "This Product is Added to Your Cart successfully",
        type: "success",
        duration: 2000,
        closable: true,
      });
    } catch (error) {
      console.error("Cart handler error:", error);
    }
  };

  return (
    <>
      <Button
        type="button"
        bg={"bg-button"}
        color={"text--button"}
        variant="solid"
        w={"full"}
        border={"none"}
        py={5}
        mt={2}
        overflow={"hidden"}
        _hover={{
          bg: "hover-bg-button",
          color: "hover-text",
          border: "none",
        }}
        onClick={cartHandler}
      >
        <FaCartPlus />
        Add to cart
      </Button>
    </>
  );
};

export default AddToCartButton;
