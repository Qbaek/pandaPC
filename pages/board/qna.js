import {
  Box,
  Text,
  Input,
  Link,
  Center,
  Flex,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Square,
} from "@chakra-ui/react";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import { GetCookie } from "../../provider/common";
import React, { useState, useEffect, useCallback } from "react";
import BaseLayout from "../../components/base_layout";
import { inputSearch } from "../../provider/board";
import Pagination from "react-js-pagination";
import { isMemberCheck } from "../../provider/auth";
import BoardNavigation from "../../components/navi/boardNavi";

// 전역변수
const axios = require("axios").default;
const MASTER_URL = process.env.MASTER_URL;

export default function BoardQna() {
  const [QnaData, setQnaData] = useState("");
  const [text, setText] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(1);

  useEffect(() => {
    getQnaData();
  }, [page]);

  // 검색
  const searchText = useCallback((e) => {
    setText(e.target.value);
  });
  const _handleSearch = async () => {
    const searchData = await inputSearch("qa", text);
    setQnaData(searchData);
  };

  // qna 리스트 불러오기
  const getQnaData = async () => {
    const URL = MASTER_URL + `/api/v2/board?type=qa&page=${page}`;
    try {
      const isLogin = await isMemberCheck();
      if (isLogin === 1) {
        const res = await axios.get(URL, {
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${await GetCookie("token")}`,
          },
        });

        setPerPage(res.data.meta.per_page);
        setTotal(res.data.meta.total);
        setQnaData(res.data.data);
      } else {
        alert("로그인이 필요한 페이지 입니다.");
        window.location.href = `/auth/login?before=/board/qna`;
      }
    } catch (e) {
      alert(e);
      return;
    }
  };

  // 현재 페이지 나타내는 함수
  const handlePageChange = (page) => setPage(page);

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
          <BoardNavigation />
          <Box width="20px" />
          <Box>
            <Square className="center-search">
              <Center
                bg="#ffebec"
                h="130px"
                w="100%"
                className="search-input-box"
              >
                <Input
                  placeholder="QnA 검색"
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
              <Text className="board-text">QnA</Text>
              <Link href="/board/write">
                <Box className="board-btn flex-center">문의하기</Box>
              </Link>
            </Box>
            <Center mt="2" marginTop={10} className="center-board_list">
              <Table variant="simple" className="qna-table">
                <Thead>
                  <Tr bg="#f9f9f9">
                    <Th className="qna-title">제목</Th>
                    <Th className="qna-date">작성일</Th>
                    <Th className="qna-status">상태</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {QnaData.length > 0 ? (
                    QnaData.map((e) => (
                      <Tr>
                        <Td className="qna-title_list">
                          <Link href={`/board/view?no=${e.wr_id}&type=qa`}>
                            {e.wr_subject}
                          </Link>
                        </Td>
                        <Td className="qna-date">
                          {/* 시간은 뺴고, 작성일만 보여주기 위해 공백 기준 자름 */}
                          {e.wr_datetime.split(" ")[0]}
                        </Td>
                        <Td>
                          {Number(e.replied) > 0 ? (
                            <Box className="qna-status-box checked flex-center">
                              답변완료
                            </Box>
                          ) : (
                            <Box className="qna-status-box flex-center">
                              답변대기
                            </Box>
                          )}
                        </Td>
                      </Tr>
                    ))
                  ) : (
                    <Td colspan="3" textAlign="center" fontSize="15px">
                      문의한 내용이 없습니다.
                    </Td>
                  )}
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
