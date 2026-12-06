import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import { Box, Flex } from "@chakra-ui/react";
import { CartDrawer } from "@/components/CartDrawer";
import { useGetAuthenticatedUser } from "@/hooks/useAuthinecatedUser";
import { useGetAuthenticatedUserCart } from "@/hooks/useAuthenticatedUserCart";

const AppLayout = () => {
  const { data: user } = useGetAuthenticatedUser();
  const {data} = useGetAuthenticatedUserCart(user?.cart?.documentId);
  
  return (
    <>
      <Flex minH="100dvh" direction={"column"}>
        <Box bg={{ base: "gray.100", _dark: "gray.900" }} px="4">
          <Navbar />
        </Box>
        <Box
          flex={1}
          w={"full"}
          maxW={"1440px"}
          mx={"auto"}
          px={{ base: 8, xl: 10 }}
        >
          <Outlet />
        </Box>
      </Flex>
      <CartDrawer />
    </>
  );
};

export default AppLayout;
