import {
  Box,
  Link,
  Center,
  Flex,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
} from "@chakra-ui/react";
import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import BaseLayout from "../../components/base_layout";
import Pagination from "react-js-pagination";
import BoardNavigation from "../../components/navi/boardNavi";
import Loading from "../../components/Loading";
import { useRouter } from "next/router";

const axios = require("axios").default;

export default function BoardReview() {
  const router = useRouter();
  const [data, setData] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(1);
  const [loadingShow, setLoadingShow] = useState(true);

  useEffect(() => {
    getData();
    setLoadingShow(true);
  }, [page]);

  // 리뷰 리스트 불러오기
  const getData = async () => {
    const URL = process.env.MASTER_URL + `/api/data/review?page=${page}`;
    const res = await axios.get(URL);
    setPerPage(res.data.perPage);
    setTotal(res.data.total);
    setData(res.data.data);
    setLoadingShow(false);
  };

  // 현재 페이지 나타내는 함수
  const handlePageChange = (page) => {
    router.push(`?page=${page}&total=${total}`);
    setPage(page);
  };

  // 평점 별 갯수 보여주는 함수
  const showStars = (e) => {
    const result = [];
    for (let i = 0; i < e.is_score; i++) {
      result.push(
        <FontAwesomeIcon
          key={i}
          icon={faStar}
          fontSize="5px!important"
          size="xs"
          color="red"
        />
      );
    }
    return result;
  };

  return (
    <BaseLayout>
      <Loading loadingShow={loadingShow} />
      <Box className="center">
        <Flex
          color="white"
          templateRows="repeat(2, 1fr)"
          templateColumns="repeat(5, 1fr)"
          gap={4}
          className="center-body"
        >
          <BoardNavigation />
          <Box width="20px" />
          <Box p="" bg="" marginBottom="20px">
            <Center
              bg="#fff"
              color="#333"
              fontSize="13"
              marginBottom="40px"
              className=" center-board_list"
            >
              <Table variant="simple" className="review-talbe">
                <Thead>
                  <Tr bg="#f9f9f9">
                    <Th className="review-talbe_num" textAlign="center">
                      번호
                    </Th>
                    <Th className="review-talbe_name" textAlign="center">
                      품목
                    </Th>
                    <Th className="review-talbe_register" textAlign="center">
                      등록자
                    </Th>
                    <Th className="review-talbe_subject" textAlign="center">
                      제목
                    </Th>
                    <Th className="review-talbe_date" textAlign="center">
                      등록일
                    </Th>
                  </Tr>
                </Thead>
                <Tbody height="600px!important">
                  {data.length > 0
                    ? data.map((e, i) => (
                        <Tr>
                          <Td textAlign="center">{e.is_id}</Td>
                          <Td>
                            <Link
                              color="blue.500"
                              href={
                                e.item !== null
                                  ? `/search/lists?keyword=${encodeURIComponent(
                                      e.item.it_name
                                    )}`
                                  : ""
                              }
                              fontSize="12px"
                            >
                              {e.item !== null ? `${e.item.it_name}` : ""}
                              <p />
                              {showStars(e)}
                            </Link>
                          </Td>
                          <Td fontSize="12px">{e.mb_id}</Td>
                          <Td fontSize="12px">{e.is_subject}</Td>
                          <Td width="30px" fontSize="12px" textAlign="center">
                            {e.is_time.substr(0, 10)}
                          </Td>
                        </Tr>
                      ))
                    : ""}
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
