import {
  Box,
  Text,
  Input,
  Table,
  Link,
  Center,
  Flex,
  Square,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
} from "@chakra-ui/react";
import React, { useState, useEffect, useCallback } from "react";
import BaseLayout from "../../components/base_layout";
import { inputSearch } from "../../provider/board";
import { getUserInfo } from "../../provider/auth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import Pagination from "react-js-pagination";
import BoardNavigation from "../../components/navi/boardNavi";
import Loading from "../../components/Loading";
import { useRouter } from "next/router";

// 전역변수
const axios = require("axios").default;
const MASTER_URL = process.env.MASTER_URL;

export default function BoardNotice() {
  const router = useRouter();
  const [noticeData, setNoticeData] = useState([]);
  const [text, setText] = useState("");
  const [level, setLevel] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(1);
  const [loadingShow, setLoadingShow] = useState(true);

  useEffect(() => {
    notice();
    setLoadingShow(true);
  }, [page]);

  // 공지사항 데이터 불러오기
  const notice = async () => {
    const URL = MASTER_URL + `/api/v2/board?type=notice&page=${page}`;
    const res = await axios.get(URL);
    setNoticeData(res.data.data);
    setPerPage(res.data.meta.per_page);
    setTotal(res.data.meta.total);

    // 관리자 인지 체크
    const user = await getUserInfo();
    setLevel(user.mb_level);
    setLoadingShow(false);
  };

  // 검색
  const searchText = useCallback((e) => {
    setText(e.target.value);
  });
  const _handleSearch = async () => {
    const searchData = await inputSearch("notice", text);
    setNoticeData(searchData);
  };

  // 현재 페이지 나타내는 함수
  const handlePageChange = (page) => {
    router.push(`?page=${page}&total=${total}`);
    setPage(page);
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
          <Box p="" bg="">
            <Square className="center-search">
              <Center
                bg="#ffebec"
                h="130px"
                w="100%"
                className="search-input-box"
              >
                <Input
                  placeholder="공지사항 검색"
                  size="md"
                  w="50%"
                  h="45px"
                  colorScheme="#000"
                  backgroundColor="#fff"
                  focusBorderColor="#E53E3E"
                  onChange={searchText}
                  value={text}
                />
                <FontAwesomeIcon
                  className="search-input__search-icon"
                  icon={faSearch}
                  onClick={() => _handleSearch()}
                />
              </Center>
            </Square>
            <Box className="board-top-bar">
              <Text className="board-text">공지사항</Text>
              {level === 10 ? (
                <Link href="/board/write?type=notice">
                  <Box className="board-btn flex-center">공지사항 쓰기</Box>
                </Link>
              ) : (
                ""
              )}
            </Box>
            <Center className="center-board_list" mt="10">
              <Table variant="simple">
                <Thead>
                  <Tr bg="#f9f9f9">
                    <Th>번호</Th>
                    <Th textAlign="center">제목</Th>
                    <Th textAlign="center">작성일</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {noticeData.length > 0
                    ? noticeData.map((e, i) => (
                        <Tr className="notice-list">
                          <Td>{e.wr_num ? String(e.wr_num).slice(1) : ""}</Td>
                          <Td>
                            <Link
                              href={`/board/view?no=${e.wr_id}&type=notice`}
                            >
                              {e.wr_subject}
                            </Link>
                          </Td>
                          <Td>{e.wr_datetime.slice(0, 10)}</Td>
                        </Tr>
                      ))
                    : ""}
                </Tbody>
              </Table>
            </Center>
            <Box marginBottom="20px">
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
          </Box>
        </Flex>
      </Box>
    </BaseLayout>
  );
}
