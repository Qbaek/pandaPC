import {
  Text,
  Input,
  Button,
  Checkbox,
  Stack,
  Center,
  Link,
  Box,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import BaseLayout from "../../../components/en/index_layout";
import React, { useState, useCallback, useEffect } from "react";
import { authLogin, socialLoginPop } from "../../../provider/auth";
import { GetCartCnt } from "../../api/cart";
import { SetToken, SetCookie, GetCookie } from "../../../provider/common";
import { useRouter } from "next/router";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const { before } = router.query;
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const checkLogin = async () => {
      if ((await GetCookie("isLogin")) === "1") {
        alert("You have already signed in.");
        window.location.replace("/en");
      }
    };
    checkLogin();
  }, []);

  // 로그인 버튼 함수
  const _handleSubmit = async () => {
    //로그인 검증하는 로딩하는 부분 띄우기
    //중복 클릭 방지등
    setIsLoading(true);
    //로그인 빈칸 검증
    if (email !== "" || password !== "") {
      const auth = await authLogin(email.trim(), password.trim());
      if (auth.status === 201) {
        await setIsLoading(true);
        await SetToken(auth.access_token);
        await SetCookie("isLogin", 1);
        //장바구니 숫자 최신화
        await GetCartCnt();
        if (before == null) {
          window.location.replace("/en");
        } else {
          const fullurl = window.location.search;
          const removeBefore = fullurl.replace("?before=", "");
          // 이전페이지로 이동
          window.location.replace(removeBefore);
        }
      } else {
        setIsLoading(true);
        alert("The email or password you entered is incorrect.");
      }
    } else {
      alert("The email or password you entered is incorrect.");
    }
  };
  const keyPressLogin = (e) => {
    if (e.key === "Enter") {
      _handleSubmit();
    }
  };

  // input state 함수
  const handleEmail = useCallback((e) => {
    setEmail(e.target.value);
  });
  const handlepassword = useCallback((e) => {
    setPassword(e.target.value);
  });
  return (
    <BaseLayout>
      <Box className="base_container" w="400px!important">
        {/* <form onSubmit={onFormSubmit}> */}
        <Stack spacing={1} width={400} marginTop={20}>
          <Text>Email</Text>
          <Input
            variant="outline"
            id="id"
            name="email"
            placeholder="example@pandaparts.com"
            marginTop="2"
            padding="6"
            value={email}
            onChange={handleEmail}
            onKeyPress={keyPressLogin}
          />
        </Stack>
        <Stack spacing={1} width={400} marginTop={5}>
          <Text>Password</Text>
          <Input
            variant="outline"
            placeholder="Enter a password"
            id="password"
            name="password"
            padding="6"
            type={"password"}
            value={password}
            onChange={handlepassword}
            onKeyPress={keyPressLogin}
          />
        </Stack>

        <Stack spacing={4} direction="row" align="center">
          <Button
            colorScheme="red"
            size="lg"
            width="100%"
            padding="7"
            marginTop={5}
            fontSize="16"
            letterSpacing="-1px"
            onClick={() => _handleSubmit()}
            onKeyPress={() => keyPressLogin()}
          >
            Sign In
          </Button>
        </Stack>
        <Center bg="fff" h="50" color="000" mb="50px">
          <Link href="/en/auth/req_password" marginRight="5px">
            {" "}
            Forgot your password?
          </Link>{" "}
          |{" "}
          <Link href="/en/auth/register" marginLeft="5px">
            {" "}
            Sign Up
          </Link>
        </Center>
      </Box>
    </BaseLayout>
  );
}
