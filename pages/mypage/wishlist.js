import {
  Box,
  Link,
  Checkbox,
  Center,
  Heading,
  Flex,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Image,
} from "@chakra-ui/react";

import BaseLayout from "../../components/base_layout";
import React, { useState, useEffect } from "react";
import { isMemberCheck } from "../../provider/auth";
import { GetCookie } from "../../provider/common";
import Pagination from "react-js-pagination";
import MypageNavigation from "../../components/navi/mypageNavi";

const axios = require("axios").default;

export default function MypageWishlist() {
  const [isAllcheck, setIsAllcheck] = useState(false);
  const [checkItems, setCheckItems] = useState([]);
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(1);

  useEffect(() => {
    isMemberCheck();
    getData();
  }, [page]);

  // 데이터를 얻는 함수
  const getData = async () => {
    const URL =
      process.env.PANDA_API_URL +
      `/api/wishlist?type=user&page=${page}&offset=${perPage}`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ` + (await GetCookie("token")),
      },
    });

    setData(res.data.list);
    setTotal(res.data.total);
  };

  // 체크박스 선택된 데이터삭제
  const _deleteData = async () => {
    if (confirm("정말 삭제하시겠습니까?") == true) {
      if (checkItems.length === 0) {
        alert("항목을 선택해주세요");
        return;
      }
      for (let no of checkItems) {
        const URL = process.env.PANDA_API_URL + `/api/wishlist/${no}`;
        const res = await axios.delete(URL, {
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ` + (await GetCookie("token")),
          },
        });
      }
      setIsAllcheck(false);
      getData();
    }
    return;
  };

  // 개별체크 이벤트
  const _handleCheck = (no) => {
    //없으면 추가
    if (!checkItems.includes(no)) {
      var newCheckItems = checkItems.concat(no);
    } else {
      var newCheckItems = checkItems.filter((e) => {
        return e !== no;
      });
    }
    setCheckItems(newCheckItems);
  };
  // 전체체크 이벤트
  const _handleAllCheck = (e) => {
    setIsAllcheck(!isAllcheck);
    if (e.target.checked) {
      const checkIdx = data.map((e) => {
        return Number(e.stocks_no);
      });
      setCheckItems(checkIdx);
    } else {
      setCheckItems([]);
    }
  };

  // idx 아이템 안에 포함되면 체크되게 표시 바꾸기
  const onCheck = (no) => {
    if (checkItems.includes(no)) {
      return true;
    } else {
      return false;
    }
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
            <Box bg="white" w="100%" p={4} color="black">
              <Heading as="h4" size="lg" color="#333" letterSpacing="-2px">
                찜 리스트
              </Heading>
            </Box>
            <Center className="center-body_list" mt="2">
              <Table variant="simple">
                <Thead>
                  <Tr bg="#f9f9f9">
                    <Th>
                      <Checkbox
                        size="md"
                        colorScheme="red"
                        borderColor="gray.500"
                        value={isAllcheck}
                        defaultValue={isAllcheck}
                        onChange={(e) => _handleAllCheck(e)}
                      />
                    </Th>
                    <Th textAlign="center">NO</Th>
                    <Th textAlign="center">이미지</Th>
                    <Th textAlign="center">품목번호</Th>
                    <Th textAlign="center">유통사</Th>
                    <Th textAlign="right">재고수량</Th>
                    <Th textAlign="center">찜날짜</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {data.length > 0 ? (
                    data.map((e, i) => (
                      <Tr>
                        <Td>
                          <Checkbox
                            size="md"
                            colorScheme="red"
                            borderColor="gray.500"
                            onChange={() => _handleCheck(Number(e.stocks_no))}
                            isChecked={onCheck(Number(e.stocks_no))}
                          />
                        </Td>
                        <Td>{i + 1}</Td>
                        <Td>
                          <Image
                            width="50px"
                            src={
                              e.it_img1
                                ? e.it_img1
                                : e.it_img2
                                ? e.it_img2
                                : "/images/no_img.png"
                            }
                          />
                        </Td>
                        <Td>
                          <Link
                            color="blue"
                            href={`/parts/view/PD${Number(e.stocks_no)}`}
                          >
                            {e.it_name}
                          </Link>
                        </Td>
                        <Td>{e.it_maker}</Td>
                        <Td textAlign="right">{e.qty}</Td>
                        <Td>{e.reg_date.slice(0, 10)}</Td>
                      </Tr>
                    ))
                  ) : (
                    <Tr>
                      <Td colspan="7" fontSize="15px" textAlign="center">
                        찜한 상품이 없습니다
                      </Td>
                    </Tr>
                  )}
                </Tbody>
              </Table>
            </Center>
            <Box width="100%" textAlign="right" paddingRight="30px">
              <Box
                marginTop="15"
                as="button"
                height="35px"
                lineHeight="1.2"
                transition="all 0.2s cubic-bezier(.08,.52,.52,1)"
                border="1px"
                px="8px"
                borderRadius="2px"
                fontSize="13px"
                letterSpacing="-2px"
                fontWeight="semibold"
                bg="#f5f6f7"
                borderColor="#ccd0d5"
                color="#4b4f56"
                _hover={{ bg: "#ebedf0" }}
                _active={{
                  bg: "#dddfe2",
                  transform: "scale(0.98)",
                  borderColor: "#bec3c9",
                }}
                _focus={{
                  boxShadow:
                    "0 0 1px 2px rgba(88, 144, 255, .75), 0 1px 1px rgba(0, 0, 0, .15)",
                }}
                onClick={() => _deleteData()}
              >
                선택한 상품 삭제
              </Box>
            </Box>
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
