import {
  Box,
  Center,
  Heading,
  Flex,
  Text,
  Link,
  List,
  ListItem,
  Input,
  Button,
} from "@chakra-ui/react";
import { GetCookie } from "../../provider/common";
import BaseLayout from "../../components/base_layout";
import Page from "../../components/common/page";
import Btn from "../../components/common/btn";
import WriteInput from "../../components/common/writeInput";
import MypageNavigation from "../../components/navi/mypageNavi";
import React, { useState, useEffect, useCallback } from "react";
import DatePicker from "react-datepicker";
import { isMemberCheck } from "../../provider/auth";
import "react-datepicker/dist/react-datepicker.css";
import { inputSearch } from "../../provider/mypage";

import Loading from "../../components/Loading";
import SearchBox from "../../components/SearchBox";
import OrderListDetail from "../../components/OrderListDetail";
import { useRouter } from "next/router";
import $ from "jquery";

// 전역변수
const axios = require("axios").default;

export default function MypageOrders() {
  const router = useRouter();
  const {
    query: { page },
  } = router;
  const [loadingShow, setLoadingShow] = useState(true);
  const [data, setData] = useState([]);
  const [curPage, setCurPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(1);
  const [text, setText] = useState("");
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [condition, setCondition] = useState("");

  useEffect(() => {
    getData();
    isMemberCheck();
    setLoadingShow(true);
  }, [page]);

  // 검색
  const searchText = useCallback((e) => {
    setText(e.target.value);
  });

  const _handleSearch = async () => {
    setLoadingShow(true);
    const searchData = await inputSearch(text);
    setData(searchData);
    setLoadingShow(false);
  };

  // 주문내역 데이터 불러오기
  const getData = async () => {
    if (!page) {
      var URL = process.env.MASTER_URL + `/api/v2/order?type=order&page=1`;
    } else {
      var URL =
        process.env.MASTER_URL + `/api/v2/order?type=order&page=${page}`;
    }

    try {
      const res = await axios.get(URL, {
        headers: {
          Authorization: `Bearer ${await GetCookie("token")}`,
        },
      });
      setPerPage(page);
      setTotal(res.data.data.pagination.totalCount);
      setData(res.data.data.contents);
      setLoadingShow(false);
    } catch (e) {
      setLoadingShow(false);
    }
  };

  for (let i = 0; i < data.length; i++) {
    if (
      data[i].od_status === "임시" ||
      data[i].od_status === "주문" ||
      data[i].od_status === "입금" ||
      data[i].od_status === "초과" ||
      data[i].od_status === "준비" ||
      data[i].od_status === "진행" ||
      data[i].od_status === "발주" ||
      data[i].od_status === "직배송"
    ) {
      $(".track-line .tab-circle-container .order").eq(i).addClass("active");
      $(".track-line .tab-circle-container .order").eq(i).text("✔");
      $(".track-line .tab-circle-container .ordering")
        .eq(i)
        .css(
          "background",
          "linear-gradient(to right, #AED6F1,#85C1E9,#5DADE2)"
        );
      $(".track-line .tab-circle-container .delivery")
        .eq(i)
        .css("background", "#ccc");
      $(".track-line .tab-circle-container .shipping")
        .eq(i)
        .css("background", "#ccc");
      $(".track-line .tab-circle-container .completion")
        .eq(i)
        .css("background", "#ccc");

      $(".track-line .tab-circle-container .order")
        .eq(i)
        .css("background", "linear-gradient(to right, #5DADE2, #3498DB");

      $(".track-line .tab-circle-container .ship")
        .eq(i)
        .css("background", "#fff");

      $(".track-line .tab-circle-container .deliver")
        .eq(i)
        .css("background", "#fff");

      $(".track-line .tab-circle-container .complete")
        .eq(i)
        .css("background", "#fff");
    } else {
      $(".track-line .tab-circle-container .order").eq(i).removeClass("active");
      $(".track-line .tab-circle-container .order").eq(i).text("");
    }

    if (data[i].od_status === "선적" || data[i].od_status === "재고") {
      $(".track-line .tab-circle-container .ship").eq(i).addClass("active");
      $(".track-line .tab-circle-container .ship").eq(i).text("✔");
      $(".track-line .tab-circle-container .ordering")
        .eq(i)
        .css(
          "background",
          "linear-gradient(to right, #AED6F1,#85C1E9,#5DADE2)"
        );
      $(".track-line .tab-circle-container .shipping")
        .eq(i)
        .css("background", "linear-gradient(to right, #5DADE2,#3498DB)");
      $(".track-line .tab-circle-container .delivery")
        .eq(i)
        .css("background", "#ccc");
      $(".track-line .tab-circle-container .completion")
        .eq(i)
        .css("background", "#ccc");

      $(".track-line .tab-circle-container .order")
        .eq(i)
        .css("background", "#fff");
      $(".track-line .tab-circle-container .ship")
        .eq(i)
        .css("background", "linear-gradient(to right, #3498DB, #2E86C1");

      $(".track-line .tab-circle-container .deliver")
        .eq(i)
        .css("background", "#fff");

      $(".track-line .tab-circle-container .complete")
        .eq(i)
        .css("background", "#fff");
    } else {
      $(".track-line .tab-circle-container .ship").eq(i).removeClass("active");
      $(".track-line .tab-circle-container .ship").eq(i).text("");
    }

    if (data[i].od_status === "배송" || data[i].od_status === "부분배송") {
      $(".track-line .tab-circle-container .deliver").eq(i).addClass("active");
      $(".track-line .tab-circle-container .deliver").eq(i).text("✔");
      $(".track-line .tab-circle-container .ordering")
        .eq(i)
        .css(
          "background",
          "linear-gradient(to right, #AED6F1,#85C1E9,#5DADE2)"
        );
      $(".track-line .tab-circle-container .shipping")
        .eq(i)
        .css("background", "linear-gradient(to right, #5DADE2,#3498DB)");
      $(".track-line .tab-circle-container .delivery")
        .eq(i)
        .css("background", "linear-gradient(to right,#3498DB,#2E86C1)");
      $(".track-line .tab-circle-container .completion")
        .eq(i)
        .css("background", "#ccc");

      $(".track-line .tab-circle-container .order")
        .eq(i)
        .css("background", "#fff");
      $(".track-line .tab-circle-container .ship")
        .eq(i)
        .css("background", "#fff");
      $(".track-line .tab-circle-container .deliver")
        .eq(i)
        .css("background", "linear-gradient(to right, #2E86C1, #2874A6");
      $(".track-line .tab-circle-container .complete")
        .eq(i)
        .css("background", "#fff");
    } else {
      $(".track-line .tab-circle-container .deliver")
        .eq(i)
        .removeClass("active");
      $(".track-line .tab-circle-container .deliver").eq(i).text("");
    }

    if (data[i].od_status === "완료" || data[i].od_status === "취소") {
      $(".track-line .tab-circle-container .complete").eq(i).addClass("active");
      $(".track-line .tab-circle-container .complete").eq(i).text("✔");
      $(".track-line .tab-circle-container .ordering")
        .eq(i)
        .css(
          "background",
          "linear-gradient(to right, #AED6F1,#85C1E9,#5DADE2)"
        );

      $(".track-line .tab-circle-container .shipping")
        .eq(i)
        .css("background", "linear-gradient(to right, #5DADE2,#3498DB)");
      $(".track-line .tab-circle-container .delivery")
        .eq(i)
        .css("background", "linear-gradient(to right,#3498DB,#2E86C1)");

      $(".track-line .tab-circle-container .completion")
        .eq(i)
        .css("background", "linear-gradient(to right,#2E86C1,#2874A6)");

      $(".track-line .tab-circle-container .order")
        .eq(i)
        .css("background", "#fff");
      $(".track-line .tab-circle-container .ship")
        .eq(i)
        .css("background", "#fff");
      $(".track-line .tab-circle-container .deliver")
        .eq(i)
        .css("background", "#fff");
      $(".track-line .tab-circle-container .complete")
        .eq(i)
        .css("background", "linear-gradient(to right, #2874A6, #21618C");
    } else {
      $(".track-line .tab-circle-container .complete")
        .eq(i)
        .removeClass("active");
      $(".track-line .tab-circle-container .complete").eq(i).text("");
    }
  }

  const handleOrderList = (e) => {
    if (e.carts.length < 5) {
      if (e.carts.length === 4) {
        e.carts.push({});
      } else if (e.carts.length === 3) {
        e.carts.push({});
        e.carts.push({});
      } else if (e.carts.length === 2) {
        e.carts.push({});
        e.carts.push({});
        e.carts.push({});
      } else if (e.carts.length === 1) {
        e.carts.push({});
        e.carts.push({});
        e.carts.push({});
        e.carts.push({});
      }
      return;
    }
    return <OrderListDetail order={e} />;
  };

  // 현재 페이지 나타내는 함수
  const handlePageChange = (page) => {
    router.push(`?page=${page}&total=${total}`);
    setCurPage(page);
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
          <MypageNavigation />
          <Box width="20px"></Box>
          <Box p="" bg="">
            <Box
              bg="white"
              w="100%"
              p={4}
              color="black"
              className="layout-header order-header"
            >
              <Heading as="h4" size="lg" color="#333" letterSpacing="-2px">
                주문 내역
              </Heading>

              <Box className="order-body_list_wrap">
                <Box className="order-body_list">
                  <Box className="order-Header__box flex-center">
                    <Box className="order-Header__search">
                      <Box className="flex-center">
                        <Text>주문번호/상품명</Text>
                      </Box>
                      <Box className="order-Header__search__right">
                        <Input
                          placeholder="주문번호, 상품명, 구매주문번호 등"
                          onChange={searchText}
                          value={text}
                        />
                        <Btn text="조회" clickEvent={_handleSearch} />
                      </Box>
                    </Box>
                  </Box>
                </Box>
                <Center mt="2" className="mypage-body center-body">
                  <Box
                    variant="simple"
                    minHeight="300px"
                    width="750px"
                    margin="50px auto"
                  >
                    <Box className="order-list__table-header">
                      <Text className="order-list__header-item" width="50px">
                        주문정보
                      </Text>
                      <Text className="flex-start " width="100px">
                        상품명
                      </Text>
                      <Text className="order-list__header-item" width="50px">
                        상품금액
                      </Text>
                      <Text className="order-list__header-item" width="50px">
                        주문상태
                      </Text>
                      <Text>비고</Text>
                    </Box>
                    <Box width="750px">
                      <List allowMultiple w="100%">
                        {data.length > 0 ? (
                          data.map((e, i) => (
                            <>
                              <Box className="track-line">
                                <div className="container">
                                  <div>
                                    <div className="tab-circle-container ordering">
                                      <div className="tab-circle order"></div>
                                      <div className="ordering"></div>
                                    </div>
                                    <div className="tab-circle-container shipping">
                                      <div className="tab-circle ship"></div>
                                      <div className="shipping"></div>
                                    </div>
                                    <div className="tab-circle-container delivery">
                                      <div className="tab-circle deliver"></div>
                                      <div className="delivery"></div>
                                    </div>
                                    <div className="tab-circle-container completion">
                                      <div className="tab-circle complete"></div>
                                      <div className="completion"></div>
                                    </div>
                                  </div>
                                  <div id="track-line">
                                    <div>
                                      {" "}
                                      <span>발주</span>
                                    </div>
                                    <div>
                                      {" "}
                                      <span>선적</span>
                                    </div>
                                    <div>
                                      {" "}
                                      <span>배송</span>
                                    </div>
                                    <div>
                                      {" "}
                                      <span>완료</span>
                                    </div>
                                  </div>
                                </div>
                              </Box>
                              <ListItem
                                className="order-list__item"
                                key={e.od_id}
                              >
                                {handleOrderList(e)}
                              </ListItem>
                            </>
                          ))
                        ) : (
                          <Box
                            width="750px"
                            fontSize="15px"
                            marginTop="20px"
                            className="flex-center"
                          >
                            데이터가 없습니다.
                          </Box>
                        )}
                      </List>
                    </Box>
                  </Box>
                </Center>
              </Box>
            </Box>

            <Page
              page={curPage}
              perPage={perPage}
              total={total}
              handlePageChange={handlePageChange}
            />
          </Box>
        </Flex>
      </Box>
    </BaseLayout>
  );
}
