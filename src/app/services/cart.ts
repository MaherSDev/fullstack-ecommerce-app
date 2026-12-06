import CookieService from "@/services/CookieService";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { setCartFromServer } from "../features/cartSlice";
import { newSessionId } from "@/utils";

export const CartApiSlice = createApi({
  reducerPath: "cartApi",
  tagTypes: ["Cart"],
  refetchOnReconnect: true,
  refetchOnMountOrArgChange: true,
  baseQuery: fetchBaseQuery({ baseUrl: import.meta.env.VITE_APi_URL }),
  endpoints: (build) => ({
    getUserCart: build.query({
      query: (documentId) => {
        return {
          url: `carts/${documentId}`,
          params: {
            "populate[0]": "cart_items",
            "populate[1]": "cart_items.product",
            "populate[2]": "cart_items.product.thumbnail",
          },
          method: "Get",
        };
      },
      async onQueryStarted(_documentId, { dispatch, queryFulfilled }) {
        try {
          const { data: response } = await queryFulfilled;

          const cartData = Array.isArray(response.data)
            ? response.data[0]
            : response.data;

          if (!cartData) return;

          dispatch(setCartFromServer(cartData.cart_items ?? []));
        } catch (error) {
          console.error("Failed to fetch cart:", error);
        }
      },
    }),
    updateUserCart: build.mutation({
      query: ({ documentId, body }) => {
        return {
          url: `carts/${documentId}`,
          method: "PUT",
          headers: { Authorization: `Bearer ${CookieService.get("jwt")}` },
          body: { data: body },
        };
      },
      invalidatesTags: ["Cart"],
    }),
    createCart: build.mutation({
      query: (userId?) => {
        const sessionId = newSessionId();
        return {
          url: `carts`,
          method: "POST",
          ...(CookieService.get("jwt") && {
            headers: {
              Authorization: `Bearer ${CookieService.get("jwt")}`,
            },
          }),
          body: { data: { user: userId ?? undefined, sessionId } },
        };
      },
      async onQueryStarted(_userId, { queryFulfilled }) {
        try {
          const { data: response } = await queryFulfilled;

          if (!response.data) return;

          if (!_userId)
            CookieService.set("guest_cart", response.data?.documentId || "");
        } catch (error) {
          console.error("Failed to fetch cart:", error);
        }
      },
      invalidatesTags: ["Cart"],
    }),
    resetUserCart: build.mutation({
      query: (documentId) => {
        return {
          url: `carts/${documentId}?populate=cart_items`,
          method: "PUT",
          headers: {},
          body: { data: { cart_items: [] } },
        };
      },
      invalidatesTags: ["Cart"],
    }),
  }),
});

export const {
  useGetUserCartQuery,
  useUpdateUserCartMutation,
  useCreateCartMutation,
  useResetUserCartMutation,
} = CartApiSlice;

// Custom hook
export const useGetAuthenticatedUserCart = (documentId?: string) => {
  const isAuthenticated = Boolean(CookieService.get("jwt"));

  return useGetUserCartQuery(documentId ?? "", {
    skip: !isAuthenticated || !documentId,
  });
};
