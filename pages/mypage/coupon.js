import {
  Box,
  Center,
  Heading,
  Flex,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Text,
} from "@chakra-ui/react";
import { GetCookie } from "../../provider/common";
import BaseLayout from "../../components/base_layout";
import React, { useState, useEffect } from "react";
import { isMemberCheck } from "../../provider/auth";
import Pagination from "react-js-pagination";
import MypageNavigation from "../../components/navi/mypageNavi";

// 전역변수
const axios = require("axios").default;

export default function MypageCoupon() {
  const [data, setData] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(1);

  useEffect(() => {
    getCouponData();
    isMemberCheck();
  }, [page]);

  // 쿠폰 데이터 불러오기
  const getCouponData = async (token) => {
    const URL =
      process.env.PANDA_API_URL +
      `/api/coupon?type=user_available&page=${page}&offset=${perPage}`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${await GetCookie("token")}`,
      },
    });
    setData([]);
    setData(res.data.list);
    setTotal(res.data.total);
  };

  // 현재 페이지 나타내는 함수
  const handlePageChange = (page) => {
    setPage(page);
  };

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
          <Box width="20px"></Box>
          <Box marginBottom="20px">
            <Box
              bg="white"
              w="100%"
              p={4}
              color="black"
              className="layout-header"
            >
              <Heading as="h4" size="lg" color="#333" letterSpacing="-2px">
                쿠폰
              </Heading>
              <Text className="mypage-Header_text">
                사용가능 쿠폰:{total}장
              </Text>
            </Box>
            <Center
              color="#333"
              mt="2"
              className="layout-body center-body_list"
            >
              {data.length > 0 ? (
                data.map((e) => (
                  <Table variant="simple">
                    <Thead>
                      <Tr bg="#f9f9f9">
                        <Th className="coupon-table_title">쿠폰명</Th>
                        <Th className="coupon-table_discount">할인금액</Th>
                        <Th className="coupon-table_deadline">만료일</Th>
                        <Th className="coupon-table_minimum">최소구매금액</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      <Tr>
                        <Td className="coupon-table_title">{e.cp_subject}</Td>
                        <Td className="coupon-table_discount">{e.cp_price}%</Td>
                        <Td className="coupon-table_deadline">
                          {e.cp_end.substr(0, 10)}
                        </Td>
                        <Td className="coupon-table_minimum">
                          {e.minimum ? e.minimum : "없음"}
                        </Td>
                      </Tr>
                    </Tbody>
                  </Table>
                ))
              ) : (
                <Box textAlign="right" pt="10px">
                  <span>등록된 쿠폰이 없습니다</span>
                </Box>
              )}
            </Center>
            <Pagination
              activePage={page}
              itemsCountPerPage={perPage}
              totalItemsCount={total}
              pageRangeDisplayed={5}
              prevPageText={"‹"}
              nextPageText={"›"}
              onChange={handlePageChange}
            />
          </Box>
        </Flex>
      </Box>
    </BaseLayout>
  );
}
