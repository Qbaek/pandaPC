import { Box, Text, Center, Heading } from "@chakra-ui/react";
import BaseLayout from "../../components/base_layout";
import React, { useCallback, useState, useEffect } from "react";
import { GetCookie } from "../../provider/common";
import { getReferrer } from "../../provider/referrer";
import EstimateNav from "../../components/navi/estimate_nav";
import Link from "next/link";

export default function EstimateSelect() {
  const [isLogin, setIsLogin] = useState(0);
  const [referrer, setReferrer] = useState("");

  useEffect(() => {
    checkLogin();
    setReferrer(getReferrer());
  }, []);

  // 로그인 체크
  const checkLogin = async () => {
    const loginInfo = await GetCookie("isLogin");
    setIsLogin(loginInfo);
  };

  return (
    <BaseLayout>
      <EstimateNav />
      <Box>
        <Center
          bg=""
          color="white"
          mt="30
      "
        >
          <img src="/images/banner_select.png" />
        </Center>
        <Heading
          size="lg"
          fontSize="24px"
          textAlign="center"
          mt="20"
          paddingBottom="10"
          letterSpacing="-2px"
          color="#555"
        >
          견적 유형을 선택해 주세요!
        </Heading>
        <Center bg="#fafafa" width="100%!important" h="350px" color="#000">
          <Box className="estimate-select__base_container">
            <Box
              bg="#fff"
              w="500px"
              p="40px 40px"
              color="#000"
              marginRight="10"
              borderRadius="10"
              border="1px"
              borderColor="#DDD"
              _hover={{ bg: "#fff9f9", transform: "scale(101%)" }}
            >
              <Text className="cursor">
                <Link
                  href={
                    Number(isLogin) === 1
                      ? "/estimate/request"
                      : `/auth/login?before=${referrer}`
                  }
                >
                  <Box className="estimate_btn">
                    <Box>
                      <Heading mb={2} letterSpacing="-2px">
                        일반 견적요청
                      </Heading>
                      <Text fontSize="lg">(20건 이하 견적 요청) </Text>
                    </Box>
                    <span>
                      <img src="/images/select_single.png" width="80px"></img>
                    </span>
                  </Box>
                </Link>
              </Text>
            </Box>
            <Box
              bg="#fff"
              w="500px"
              p="40px 40px"
              color="#000"
              borderRadius="10"
              border="1px"
              borderColor="#DDD"
              _hover={{ bg: "#fff9f9", transform: "scale(101%)" }}
            >
              <Text className="cursor">
                <Link
                  href={
                    Number(isLogin) === 1
                      ? "/estimate/request_file"
                      : `/auth/login?before=${referrer}`
                  }
                >
                  <Box className="estimate_btn">
                    <Box>
                      <Heading mb={2} letterSpacing="-2px">
                        파일업로드 (BOM견적)
                      </Heading>
                      <Text fontSize="lg">(20건 초과 견적 요청)</Text>
                    </Box>
                    <img src="/images/select_xlsx.png" width="80px"></img>
                  </Box>
                </Link>
              </Text>
            </Box>
          </Box>
        </Center>
      </Box>
    </BaseLayout>
  );
}
