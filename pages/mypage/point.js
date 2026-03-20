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

export default function MypagePoint() {
  const [data, setData] = useState("");
  const [pointSum, setPointSum] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(1);

  useEffect(() => {
    getPointData();
    isMemberCheck();
  }, [page]);

  // 포인트 데이터 불러오기
  const getPointData = async () => {
    const URL =
      process.env.PANDA_API_URL +
      `/api/point?type=user&page=${page}&offset=${perPage}`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${await GetCookie("token")}`,
      },
    });
    setData([]);
    setData(res.data.list);
    setTotal(res.data.total);
    setPointSum(Number(res.data.point.available_point));
  };

  // 사용 가능한 포인트 함수
  const sumPoint = (data) => {
    let sum = 0;
    if (data.length > 0) {
      for (let i of data) {
        sum = sum + i.po_point;
      }
    }
    setPointSum(sum);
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
          <Box p="" bg="" marginBottom="20px">
            <Box
              bg="white"
              w="100%"
              p={4}
              color="black"
              className="point-Header"
            >
              <Heading as="h4" size="lg" color="#333" letterSpacing="-2px">
                포인트 내역
              </Heading>
              <Text className="point-Header_text">
                사용가능 포인트:{pointSum.toLocaleString()}
              </Text>
            </Box>

            <Center mt="2" className="point-body center-body_list">
              <Table variant="simple">
                <Thead>
                  <Tr bg="#f9f9f9">
                    <Th className="point-table_content">포인트 내역</Th>
                    <Th className="point-table_point">지급 포인트 </Th>
                    <Th className="point-table_use_point">사용포인트</Th>
                    <Th className="point-table_datetime">내역 일시</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {data.length > 0 ? (
                    data.map((e) => (
                      // eslint-disable-next-line react/jsx-key
                      <Tr>
                        <Td key={e.po_id} className="point-table_content">
                          {e.po_content}
                        </Td>
                        <Td key={e.po_id} className="point-table_point">
                          {e.po_point
                            ? Number(e.po_point).toLocaleString()
                            : ""}
                        </Td>
                        <Td className="point-table_use_point">
                          {e.use_point === null
                            ? 0
                            : Number(e.po_use_point).toLocaleString()}
                        </Td>
                        <Td className="point-table_datetime">
                          {e.po_datetime.substr(0, 10)}
                        </Td>
                      </Tr>
                    ))
                  ) : (
                    <Td colspan="4" textAlign="center" fontSize="15px">
                      사용 가능한 포인트가 없습니다.
                    </Td>
                  )}
                </Tbody>
              </Table>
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
