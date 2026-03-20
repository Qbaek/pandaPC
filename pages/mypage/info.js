import {
  Box,
  Text,
  Input,
  Button,
  Stack,
  Center,
  SimpleGrid,
  Heading,
  Flex,
  RadioGroup,
  Radio,
} from "@chakra-ui/react";

import MypageNavigation from "../../components/navi/mypageNavi";
import BaseLayout from "../../components/base_layout";
import { GetCookie } from "../../provider/common";
import React, { useState, useEffect, useCallback } from "react";
import { getUserInfo, isMemberCheck } from "../../provider/auth";
import { getMainCarrier } from "@sentry/hub";

// 전역변수
const axios = require("axios").default;
const MASTER_URL = process.env.MASTER_URL;

export default function MypageInfo() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [tel, setPhoneNum] = useState("");
  const [getEmail, setGetEmail] = useState(1);

  useEffect(() => {
    getToken();
    isMemberCheck();
  }, []);

  // 토큰을 얻는 함수
  const getToken = async () => {
    const token = await GetCookie("token");
    setToken(token);
    userInfo();
  };

  // 접속자 정보를 가져오는 함수
  const userInfo = async () => {
    const res = await getUserInfo();
    setEmail(res.mb_email);
    setName(res.mb_name);
    setCompanyName(res.mb_nick);
    setPhoneNum(res.mb_tel);
  };

  // 새로 수정된 데이터를 등록하는 버튼 함수
  const _saveNewUserInfo = async () => {
    try {
      if (companyName !== "" && tel !== "" && getEmail !== "") {
        const URL = MASTER_URL + "/api/v2/user?type=info";
        const result = await axios.post(
          URL,
          { companyName: companyName, tel: tel, mb_mailling: getEmail },
          {
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (result.status === 200) {
          alert("회원정보 수정이 완료되었습니다.");
          window.location.reload();
        } else {
          alert("회원정보 수정이 실패하였습니다.");
          window.location.reload();
        }
      } else {
        alert("항목을 채워주세요");
      }
    } catch (e) {
      alert("에러 발생");
    }
  };
  // input state 함수
  const handleCompanyName = useCallback((e) => {
    setCompanyName(e.target.value);
  });
  const handlePhoneNum = useCallback((e) => {
    setPhoneNum(e.target.value);
  });
  return (
    <BaseLayout>
      <Box className="center">
        <Flex
          color="white"
          templateRows="repeat(2, 1fr)"
          templateColumns="repeat(5, 1fr)"
          gap={4}
          className="center-body"
        >
          <MypageNavigation />
          <Box width="20px" />

          <Box p="" bg="">
            <Box
              bg="white"
              w="100%"
              p={4}
              color="black"
              className="modify_info"
            >
              <Heading as="h4" size="lg" color="#333" letterSpacing="-2px">
                회원정보 수정
              </Heading>
              <Text fontSize="md" marginTop="5">
                회원 정보를 수정하신 후 정보수정 버튼을 눌러주세요.
              </Text>
              <Stack spacing={1} width={400} marginTop={10}>
                <Text>아이디(이메일)</Text>
                <Input
                  variant="outline"
                  id="id"
                  name="email"
                  placeholder="example@pandaparts.com"
                  borderColor="#ccc"
                  marginTop="2"
                  padding="6"
                  background="#eee"
                  value={email}
                  isDisabled
                />
              </Stack>
              <Stack spacing={1} width={400} marginTop={5}>
                <Text>이름</Text>
                <Input
                  variant="outline"
                  id="id"
                  name="email"
                  placeholder="example@pandaparts.com"
                  borderColor="#ccc"
                  marginTop="2"
                  padding="6"
                  background="#eee"
                  value={name}
                  isDisabled
                />
              </Stack>
              <Stack spacing={1} width={400} marginTop={5}>
                <Text>회사명</Text>
                <Input
                  variant="outline"
                  id="id"
                  name="email"
                  placeholder=""
                  borderColor="#ccc"
                  marginTop="2"
                  padding="6"
                  value={companyName}
                  onChange={handleCompanyName}
                />
              </Stack>
              {/* =======비밀번호 변경 미구현====== */}
              {/* <Stack spacing={1} width={400} marginTop={5}>
              <Text>비밀번호 수정</Text>
              <Button
                borderColor="gray.500"
                size="lg"
                width="100%"
                padding="7"
                marginTop={5}
                fontSize="16"
                letterSpacing="-1px"
              >
                변경
              </Button>
            </Stack> */}
              <Stack spacing={1} width={400} marginTop={5}>
                <Text>연락처</Text>
                <Input
                  variant="outline"
                  id="id"
                  name="email"
                  placeholder=""
                  borderColor="#ccc"
                  marginTop="2"
                  padding="6"
                  value={tel}
                  onChange={handlePhoneNum}
                />
              </Stack>
              <Stack spacing={1} width={400} marginTop={5}>
                <Text>정보 이메일 수신</Text>
                <SimpleGrid columns={2} spacing={10}>
                  <RadioGroup defaultValue="1" onChange={setGetEmail}>
                    <Radio
                      size="lg"
                      isInvalid
                      colorScheme="red"
                      fontWeight="bold"
                      marginRight="5"
                      value="1"
                    >
                      수신
                    </Radio>
                    <Radio
                      size="lg"
                      isInvalid
                      colorScheme="red"
                      fontWeight="bold"
                      value="0"
                    >
                      미수신
                    </Radio>
                  </RadioGroup>
                </SimpleGrid>
              </Stack>
              <Stack spacing={1} width={400} marginTop={5}>
                <Button
                  colorScheme="red"
                  size="lg"
                  width="100%"
                  padding="7"
                  marginTop={5}
                  fontSize="16"
                  letterSpacing="-1px"
                  onClick={_saveNewUserInfo}
                >
                  회원 정보 수정
                </Button>
              </Stack>
            </Box>
            <Center bg="white" w="750px" h="" color="#555" mt="10"></Center>
          </Box>
        </Flex>
      </Box>
    </BaseLayout>
  );
}
