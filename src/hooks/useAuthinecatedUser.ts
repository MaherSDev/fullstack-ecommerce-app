import { useGetDashboardSingleUserQuery } from "@/app/services/user";
import CookieService from "@/services/CookieService";

export const useGetAuthenticatedUser = () => {
  return useGetDashboardSingleUserQuery("", {
    skip: !CookieService.get("jwt"),
  });
};