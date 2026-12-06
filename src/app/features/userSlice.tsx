import type { IUserData } from "@/interfaces";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { UsersApiSlice } from "../services/user";
import type { RootState } from "../store";

interface IUserState {
  user: IUserData | null;
  isLoading: boolean;
}

const initialState: IUserState = {
  user: null,
  isLoading: true,
};

const userSlice = createSlice({
  name: "user",
  initialState,

  reducers: {
    setUser: (state, action: PayloadAction<IUserData>) => {
      state.user = action.payload;
    },

    clearUser: (state) => {
      state.user = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addMatcher(
        UsersApiSlice.endpoints.getDashboardSingleUser.matchPending,
        (state) => {
          state.isLoading = true;
        },
      )
      .addMatcher(
        UsersApiSlice.endpoints.getDashboardSingleUser.matchFulfilled,
        (state, action) => {
          state.user = action.payload;
          state.isLoading = false;
        },
      )
      .addMatcher(
        UsersApiSlice.endpoints.getDashboardSingleUser.matchRejected,
        (state) => {
          state.user = null;
          state.isLoading = false;
        },
      );
  },
});

export const { setUser, clearUser } = userSlice.actions;

export const selectUser = ({ user }: RootState) => user;

export default userSlice.reducer;
