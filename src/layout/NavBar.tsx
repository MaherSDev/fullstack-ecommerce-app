import {
  Flex,
  Stack,
  Avatar,
  Menu,
  Portal,
  HStack,
  Heading,
  Circle,
  Float,
  IconButton,
  Text,
  VStack,
  Link,
} from "@chakra-ui/react";
import { ColorModeButton } from "../components/ui/color-mode";
import { FaShoppingCart, FaUser } from "react-icons/fa";
import {
  Link as RouterLink,
  useLocation,
  type LinkProps,
} from "react-router-dom";
import type { ForwardRefExoticComponent, RefAttributes } from "react";
import { selectCart } from "@/app/features/cartSlice";
import { useDispatch, useSelector } from "react-redux";
import { onOpenCartDrawerAction } from "@/app/features/globalSlice";
import { selectUser } from "@/app/features/userSlice";
import { logoutHandler } from "@/utils";

interface IProps {
  children:
    | string
    | ForwardRefExoticComponent<LinkProps & RefAttributes<HTMLAnchorElement>>;
}

export default function Navbar() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const { cartProducts } = useSelector(selectCart);
  const { user } = useSelector(selectUser);
  const Links = ["Products"];

  const NavLink = ({ children }: IProps) => {
    console.log(pathname === `/${children}`.toLowerCase());
    const isActive = pathname === `/${children}`.toLowerCase();
    return (
      <Link
        asChild
        fontWeight={"medium"}
        rounded={"md"}
        outline="none"
        _hover={{
          textDecoration: "none",
          color: "primary",
        }}
        aria-current={isActive ? "page" : undefined}
        _currentPage={{ color: "primary" }}
      >
        <RouterLink to={`/${children}`.toLowerCase()}>
          {children.toString()}
        </RouterLink>
      </Link>
    );
  };

  const onOpen = () => {
    dispatch(onOpenCartDrawerAction());
  };

  return (
    <Flex
      h="16"
      align="center"
      justify="space-between"
      w={"full"}
      maxW={"1440px"}
      mx={"auto"}
    >
      <Flex gap={6} align="flex-end" justify="start">
        <RouterLink to={"/"}>
          <Heading textAlign="center" size="xl" mx={2}>
            My App
          </Heading>
        </RouterLink>
        <HStack as={"nav"} gap={4} display={{ base: "none", md: "flex" }}>
          {Links.map((link) => (
            <NavLink key={link}>{link}</NavLink>
          ))}
        </HStack>
      </Flex>
      <Flex align="center">
        <Stack direction="row" gap="6" h="2.5rem" alignItems={"center"}>
          {/* Dark Mode */}
          <Flex h="1.5rem" justifyContent={"center"} gap="6">
            <ColorModeButton
              unstyled
              rounded="full"
              _hover={{ color: "primary" }}
            />
            <IconButton
              onClick={onOpen}
              position={"relative"}
              cursor={"pointer"}
              transition={"all ease-in-out .2s"}
              unstyled
              _hover={{ color: "primary" }}
            >
              <FaShoppingCart size={"1.5rem"} />
              {cartProducts.totalQuantity ? (
                <Float right={0}>
                  <Circle
                    minH="20px"
                    minW="20px"
                    lineHeight={"20px"}
                    w={`${cartProducts.totalQuantity >= 10 ? cartProducts.totalQuantity.toString().length * 12 : 20}px`}
                    bg="primary"
                    color="white"
                  >
                    {cartProducts.totalQuantity}
                  </Circle>
                </Float>
              ) : (
                ""
              )}
            </IconButton>
          </Flex>
          {!user ? (
            <IconButton
              cursor={"pointer"}
              transition={"all ease-in-out .2s"}
              w="2.5rem"
              unstyled
              _hover={{ color: "primary" }}
            >
              <RouterLink to={"/login"}>
                <FaUser size={"1.5rem"} />
                {/* Login */}
              </RouterLink>
            </IconButton>
          ) : (
            <Menu.Root>
              <Menu.Trigger asChild h={"auto"}>
                <IconButton outline="none" px={0} unstyled cursor={"pointer"}>
                  <Avatar.Root size="sm">
                    {user?.avatar ? (
                      <Avatar.Image
                        src={`${import.meta.env.VITE_SERVER_URL}${user?.avatar?.url}`}
                        alt={user.avatar?.alternativeText}
                      />
                    ) : (
                      <Avatar.Fallback name={user?.fullName} />
                    )}
                  </Avatar.Root>
                </IconButton>
              </Menu.Trigger>

              <Portal>
                <Menu.Positioner>
                  <Menu.Content minW={"200px"}>
                    <Menu.Item value="userData" justifyContent={"uset"}>
                      <HStack py={1}>
                        <Avatar.Root boxSize="80px">
                          <Avatar.Image
                            src={`${import.meta.env.VITE_SERVER_URL}${user?.avatar?.url}`}
                          />
                          <Avatar.Fallback name={user?.fullName} />
                        </Avatar.Root>
                        <VStack align={"left"} textAlign={"left"}>
                          <Text>{user?.fullName}</Text>
                          <Text
                            color="fg.muted"
                            textStyle="sm"
                            maxInlineSize={"160px"}
                            overflow={"hidden"}
                            textOverflow={"ellipsis"}
                            whiteSpace={"nowrap"}
                          >
                            {user?.email}
                          </Text>
                        </VStack>
                      </HStack>
                    </Menu.Item>
                    <Menu.Separator />

                    <Menu.Item value="account">My Account</Menu.Item>

                    <Menu.Item value="settings">Settings</Menu.Item>

                    <Menu.Item
                      onClick={logoutHandler}
                      value="logout"
                      color="red.400"
                    >
                      Logout
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          )}
          {/* ✅ NEW MENU API */}
        </Stack>
      </Flex>
    </Flex>
  );
}
