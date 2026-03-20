import { useRouter } from "next/router";
import {
  Box,
  Text,
  Link,
  List,
  ListItem,
  Checkbox,
  Button,
  Image,
  Center,
  Radio,
  RadioGroup,
} from "@chakra-ui/react";

import React, { useState, useEffect, useCallback, useRef } from "react";
import BaseLayout from "../../components/base_layout";
import styles from "../../styles/Home.module.css";
import { description, period, logo } from "../../components/search";
import Loading from "../../components/Loading";
import Goto from "../../components/goto";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFilePdf,
  faAngleDown,
  faAngleUp,
  faMinus,
  faTruck,
  faStar,
} from "@fortawesome/free-solid-svg-icons";
import { lifecycle } from "../../provider/common";
import { NextSeo } from "next-seo";
import Btn from "../../components/common/btn";
import { GetCookie } from "../../provider/common";
//견적바구니 개수 추가
import { useRecoilState } from "recoil";
import { quoteCntState } from "../../atoms/state";

// 전역변수
const axios = require("axios").default;
const SEARCH_API_URL = process.env.SEARCH_API_URL;

export default function SearchList() {
  const router = useRouter();

  const { keyword } = router.query;
  const [isShowMaker, setShowMaker] = useState(true);
  const [isShowDistributor, setShowDistributor] = useState(true);
  const [datas, setDatas] = useState([]);
  const [manufacturer, setmMnufacturer] = useState([]);
  const [distributor, setDistributor] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loadingShow, setLoadingShow] = useState(true);
  const [searchShow, setSearchShow] = useState(false);
  const [noneSearchShow, setNoneSearchShow] = useState(false);
  const [searchError, SetsearchError] = useState(false);
  const [filterListManu, setFilterListManu] = useState([]);
  const [filterListSrc, setFilterListSrc] = useState([]);
  const [isLogin, setIsLogin] = useState("0");
  const [quoteCnt, setQuoteCnt] = useRecoilState(quoteCntState);

  useEffect(() => {
    start_search(keyword);
    showSelect();
    isLoginCheck();
  }, []);

  const isLoginCheck = async () => {
    const isLogin = await GetCookie("isLogin");
    setIsLogin(isLogin);
  };
  // 검색시작
  const start_search = async (keyword) => {
    try {
      // 키워드의 끝에 하나 이상의 스페이스가 있는지 확인하고 제거
      keyword = keyword.trimEnd();

      //기본적으로 키워드를 인코딩 처리해서 날림
      const encodeKeyword = btoa(
        keyword.startsWith("%") ? keyword : encodeURIComponent(keyword)
      );

      // 렌더함수
      async function render(result) {
        if (result.data.data.parts) {
          setFilterListManu(result.data.data.filter.manufacturers);
          // 앞글자만 대문자로 표기
          const formattedSources = result.data.data.filter.sources.map(
            (name) => name.charAt(0).toUpperCase() + name.slice(1)
          );

          setFilterListSrc(formattedSources);
          // 렌더링하기 위한 데이터로 가공
          if (result.data.data.parts.length > 0) {
            setLoadingShow(false);

            // 제품 price 정보에 it_id 추가
            result.data.data.parts.map((part) => {
              part.price = part.price
                .filter(
                  (pr) =>
                    pr.source !== "future" &&
                    pr.source !== "corestaff" &&
                    pr.source !== "dfrobot"
                )
                .map((pr) => {
                  let newObj = { ...pr, it_id: part.it_id };
                  return newObj;
                });
            });

            setDatas(result.data.data.parts);
          }
          setLoadingShow(false);
        }
      }

      //======= 필터 적용할때 ===================
      if ("type" in router.query) {
        const { source, manufacturer, pn, sort } = router.query;
        var URL = `${SEARCH_API_URL}/search/${encodeKeyword}?type=filter&source=${source}&manufacturer=${manufacturer}&pn=${pn}&sort=${sort}`;
      } else {
        //======== 필터 적용 안할때 ===================
        var URL = `${SEARCH_API_URL}/search/${encodeKeyword}`;
      }

      // 첫번째 fetch
      let res = await axios.get(URL);
      // 첫번째 렌더링 과정에서 데이터가 끝일때
      if (res.data.msg == "Success") {
        // 데이터가 없으면 결과없는 화면 뜨게하기
        if (res.data.data.parts.length === 0) {
          setNoneSearchShow(true);
          setSearchShow(false);
          setLoadingShow(false);
        } else {
          setNoneSearchShow(false);
          setSearchShow(true);
          setLoadingShow(false);
          render(res);
        }
        return;
      } else {
        // 첫번째 렌더링 진행
        setNoneSearchShow(false);
        setSearchShow(true);
        render(res);
      }
      // 아직 데이터가 남았으면 풀링 실행
      if (res.data.msg == "In Process") {
        var intervalID = setInterval(async function () {
          // 연속 fetch
          let res = await axios.get(URL);

          // 마지막 데이터 처리
          if (res.data.msg == "Success") {
            clearInterval(intervalID);
            // 검색결과 없을때
            if (res.data.data.parts.length === 0) {
              setNoneSearchShow(true);
              setSearchShow(false);
              setLoadingShow(false);
            }
          }
          render(res);
        }, 1500); // 1000 milliseconds = 1 second.
      }
      // 검색 에러 대응
    } catch (e) {
      console.log("Error:", e);
      setLoadingShow(false);
      SetsearchError(true);
      setSearchShow(false);
    }
  };

  // selected 된 항목들 표시 해주기
  const showSelect = () => {
    // selected 된 항목들 표시 해주기
    if ("type" in router.query) {
      const { source, manufacturer } = router.query;
      let selectedSource = source.split(",");
      let selectedManufacturer = manufacturer.split(",");

      //배열에서 값이 ''인것 필터링으로 제거
      selectedSource = selectedSource.filter((e) => e != "");
      selectedManufacturer = selectedManufacturer.filter((e) => e != "");

      if (manufacturer !== "" && source !== "") {
        const selectedArray = [...selectedManufacturer, ...selectedSource];
        setDistributor(selectedSource);
        setmMnufacturer(selectedManufacturer);
        setSelected(selectedArray);
      } else if (manufacturer === "") {
        setDistributor(selectedSource);
        setSelected(selectedSource);
      } else if (source === "") {
        setmMnufacturer(selectedManufacturer);
        setSelected(selectedManufacturer);
      } else {
        setSelected([]);
      }
    } else {
      setSelected([]);
    }
  };

  // checkbox 필터선택 함수
  const handleQuery = useCallback((e) => {
    let checked = e.target.checked;
    let value = e.target.value.split(" ");
    // 체크되어있으면 추가
    if (checked === true) {
      if (value[0] === "manufacturer") {
        setmMnufacturer((current) => current.concat(value.slice(1).join(" ")));
      } else {
        setDistributor((current) => current.concat(value[1]));
      }
      setSelected((current) => current.concat(value.slice(1).join(" ")));
    } else {
      // 체크 해제 것들은 제거
      if (value[0] === "manufacturer") {
        setmMnufacturer((current) =>
          current.filter((e) => e !== value.slice(1).join(" "))
        );
      } else {
        setDistributor((current) => current.filter((e) => e !== value[1]));
      }
      setSelected((current) =>
        current.filter((e) => e !== value.slice(1).join(" "))
      );
    }
  });

  // 정렬 체크( 납기 빠른순, 재고 많은 순)
  const handleOrder = (e) => {
    _handleFilterSearch(e);
  };

  //필터적용 버튼 실행 함수
  const _handleFilterSearch = (e) => {
    // 검색된 현재값
    const current = `/search/lists?keyword=${
      keyword.startsWith("%") ? keyword : encodeURIComponent(keyword)
    }`;

    if (e === "all") {
      window.location.href = `/search/lists?keyword=${
        keyword.startsWith("%") ? keyword : encodeURIComponent(keyword)
      }`;
      return;
    }

    // 키워드 검색
    if (e == "keyword") {
      window.location.href = `${current}&type=filtered&manufacturer=${manufacturer}&source=${distributor}&pn=${keyword}&sort=day`;
      return;
    }
    // 라디오 버튼을 눌렀을때 반응하는 실행
    if (e == "day" || e == "qty") {
      window.location.href = `${current}&type=filtered&manufacturer=${manufacturer}&source=${distributor}&pn=&sort=${e}`;
    } else {
      // 필터적용 버튼 눌렀을때 실행
      if (router.query.sort) {
        window.location.href = `${current}&type=filtered&manufacturer=${manufacturer}&source=${distributor}&pn=&sort=${router.query.sort}`;
        // 기본값 필터링은 납기순
      } else {
        window.location.href = `${current}&type=filtered&manufacturer=${manufacturer}&source=${distributor}&pn=&sort=day`;
      }
    }
  };

  // 선택초기화 버튼 실행 함수
  const _handleResetSearch = () => {
    const current = `/search/lists?keyword=${
      keyword.startsWith("%") ? keyword : encodeURIComponent(keyword)
    }`;
    window.location.href = `${current}`;
  };

  // 여닫는 함수
  const _handleShowmaker = () => {
    setShowMaker(!isShowMaker);
  };
  const _handleShowDirstributor = () => {
    setShowDistributor(!isShowDistributor);
  };

  // 컨텐츠 제공 대문자화
  const capitalize = (str) => str[0].toUpperCase() + str.slice(1);

  const CombineBotAsked = async (isLoginCheck, data, pics) => {
    if (data.source === "pandaparts") {
      if (isLoginCheck === "0") {
        const href = `/auth/login?before=/parts/inventory/${data.it_id}`;
        router.push(href);
        return;
      }

      if (isLoginCheck === "1") {
        router.push(`/parts/inventory/${data.it_id}`);
        return;
      }
    }

    // 로그인이 되어있으면 견적바구니로 바로 요청
    if (isLoginCheck === "1") {
      const body = [];

      body.push({
        it_id: data.it_id,
        it_brand: data.manufacturer,
        it_name: data.pn,
        it_maker: data.source,
        qty: pics.stock,
      });

      try {
        const URL = process.env.PANDA_API_URL + "/api/mall/insertQuoteLists";
        const result = await axios.post(URL, body, {
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${await GetCookie("token")}`,
          },
        });
        if (result.data.status === 200) {
          setQuoteCnt(result.data.quoteAllCnt);
          if (
            confirm(
              "견적바구니에 저장되었습니다. 견적바구니로 이동하시겠습니까?"
            ) === true
          ) {
            router.push(`/marketplace/cart`);
            return;
          }
        } else {
          alert("견적바구니에 저장이 실패하였습니다.");
        }
      } catch (e) {
        console.log(e);
        alert("견적바구니에 저장이 실패하였습니다.");
      }
    } else {
      const basePath = `/search/lists?keyword=${keyword}`;
      const href = `/auth/login?before=${basePath}`;
      router.push(href);
    }
    // 미 로그인 되어있으면 로그인 화면으로 간다.
  };

  return (
    <>
      <NextSeo
        title={
          keyword.startsWith("%")
            ? decodeURIComponent(keyword)
            : keyword + " - 실시간 재고 검색"
        }
        description={
          keyword.startsWith("%")
            ? decodeURIComponent(keyword)
            : keyword + " 가격비교, 재고확인, 데이터시트, 전자부품 쇼핑몰"
        }
        canonical={
          process.env.PANDA_LIVE_URL +
          "/search/lists?keyword=" +
          keyword.startsWith("%")
            ? keyword
            : encodeURIComponent(keyword)
        }
        openGraph={{
          title: keyword.startsWith("%")
            ? decodeURIComponent(keyword)
            : keyword + " - 실시간 재고 검색",
          description: keyword.startsWith("%")
            ? decodeURIComponent(keyword)
            : keyword + " 가격비교, 재고확인, 데이터시트, 전자부품 쇼핑몰",

          url:
            process.env.PANDA_LIVE_URL +
            "/search/lists?keyword=" +
            keyword.startsWith("%")
              ? keyword
              : encodeURIComponent(keyword),
        }}
      />
      <BaseLayout>
        <Loading loadingShow={loadingShow} />
        <Box className="search_container">
          {/* ============ 검색결과 데이터가 있을때  ============*/}
          <Box className={searchShow ? "search" : "search-hidden"}>
            <Box className="search_filter_wrap">
              <Box className="search_filter_box">
                <Box
                  className={
                    "search__filter_title " +
                    (isShowMaker
                      ? "filter-title--collapsed"
                      : "filter-title--expanded")
                  }
                >
                  {filterListManu.length > 5 ? (
                    isShowMaker ? (
                      <>
                        <h3>제조사</h3>
                        <Box
                          onClick={_handleShowmaker}
                          className="search_filter_close"
                        >
                          <Text>
                            <FontAwesomeIcon
                              icon={faAngleDown}
                            ></FontAwesomeIcon>
                          </Text>
                        </Box>
                      </>
                    ) : (
                      <>
                        <h3>제조사</h3>
                        <Box
                          onClick={_handleShowmaker}
                          className="search_filter_close"
                        >
                          <FontAwesomeIcon icon={faAngleUp}></FontAwesomeIcon>
                        </Box>
                      </>
                    )
                  ) : (
                    <>
                      <h3>제조사</h3>
                      <Box className="search_filter_close" />
                    </>
                  )}
                </Box>
                <List
                  className={
                    "search_category_list " +
                    (isShowMaker
                      ? "search_filter__overflow-hidden"
                      : "search_filter__overflow-show")
                  }
                >
                  {filterListManu.length > 0
                    ? filterListManu.map((e) => (
                        <ListItem>
                          <Box>
                            {selected.includes(e) ? (
                              <Checkbox
                                className="search__filter-checkbox"
                                value={`manufacturer ${e}`}
                                onChange={handleQuery}
                                defaultIsChecked
                              >
                                <Text className="filter_company_name">{e}</Text>
                              </Checkbox>
                            ) : (
                              <Checkbox
                                className="search__filter-checkbox"
                                value={`manufacturer ${e}`}
                                onChange={handleQuery}
                              >
                                <Text className="filter_company_name">{e}</Text>
                              </Checkbox>
                            )}
                          </Box>
                        </ListItem>
                      ))
                    : ""}
                </List>
              </Box>
              <Box className="search_filter_box">
                <Box
                  className={
                    "search__filter_title " +
                    (isShowDistributor
                      ? "filter-title--collapsed"
                      : "filter-title--expanded")
                  }
                >
                  {filterListSrc.length > 5 ? (
                    isShowDistributor ? (
                      <>
                        <h3>유통사</h3>
                        <Box
                          onClick={_handleShowDirstributor}
                          className="search_filter_close"
                        >
                          <Text>
                            <FontAwesomeIcon
                              icon={faAngleDown}
                            ></FontAwesomeIcon>
                          </Text>{" "}
                        </Box>
                      </>
                    ) : (
                      <>
                        <h3>유통사</h3>
                        <Box
                          onClick={_handleShowDirstributor}
                          className="search_filter_close"
                        >
                          <Text>
                            <FontAwesomeIcon icon={faAngleUp}></FontAwesomeIcon>
                          </Text>{" "}
                        </Box>
                      </>
                    )
                  ) : (
                    <>
                      <h3>유통사</h3>
                      <Box className="search_filter_close" />
                    </>
                  )}
                </Box>
                <List
                  className={
                    "search_category_list " +
                    (isShowDistributor
                      ? "search_filter__overflow-hidden"
                      : "search_filter__overflow-show")
                  }
                >
                  {filterListSrc.length > 0
                    ? filterListSrc.map((e) => (
                        <ListItem>
                          <Box className="search__filter-listItem-grid">
                            {selected.includes(e) ? (
                              <Checkbox
                                className="search__filter-checkbox"
                                value={`distributor ${e}`}
                                onChange={handleQuery}
                                defaultChecked
                              >
                                <Text className="filter_company_name">{e}</Text>
                              </Checkbox>
                            ) : (
                              <Checkbox
                                className="search__filter-checkbox"
                                value={`distributor ${e}`}
                                onChange={handleQuery}
                              >
                                <Text className="filter_company_name">{e}</Text>
                              </Checkbox>
                            )}
                          </Box>
                        </ListItem>
                      ))
                    : ""}
                </List>
              </Box>

              <Box className="search_filter_condition">
                <Box className="search_filter_ctrl">
                  {" "}
                  <Btn
                    text="선택초기화"
                    classProp="search__filter-reset"
                    backgroundColor="#aeb6bf"
                    borderRadius="100px"
                    clickEvent={_handleResetSearch}
                  />
                </Box>

                <List className="search_filter_select_list">
                  {selected.length > 0
                    ? selected.map((e) => (
                        <ListItem className="search__filter-listItem flex-center">
                          <Text>{e}</Text>
                        </ListItem>
                      ))
                    : ""}
                </List>
                <Box className="search_filter_ctrl">
                  {" "}
                  <Btn
                    text="필터적용"
                    classProp="search_filter_box__selected-btn flex-center"
                    borderRadius="100px"
                    clickEvent={_handleFilterSearch}
                  />
                </Box>
              </Box>
            </Box>

            {/*=======*=======*============== 데이터 검색결과 =======*=======*==============*/}

            <Box className="search_main">
              <Box className="search_list_header">
                <Box className="search_list_header_wrap">
                  <RadioGroup
                    onChange={handleOrder}
                    value={
                      router.query.sort
                        ? router.query.pn
                          ? "keyword"
                          : router.query.sort
                        : "all" // sort 없으면 기본값 all
                    }
                  >
                    <Radio value="all">메타서치</Radio>
                    <Radio value="day">납기순</Radio>
                    <Radio value="qty">재고순</Radio>
                    <Radio value="keyword">검색어만 보기</Radio>
                  </RadioGroup>
                </Box>
                <Box className="search-blank" />
              </Box>
              <List>
                {datas.length > 0 ? (
                  datas.map((data) =>
                    data.price.length > 0 ? (
                      <ListItem className="search-list__data">
                        <Box className="search_list_content flex-between">
                          <Box className="search-list__product flex-between">
                            <Image
                              src={data.image_origin || "/images/no_img.png"} // null, undefined 체크
                              onError={(e) => {
                                e.target.src = "/images/no_img.png"; // 404 등 로드 실패 체크
                              }}
                              className="search_list_img"
                            />
                            <Box className="search-list__produc search-list__content-info">
                              <Box className="search-list__content-info__up">
                                <Text fontSize="12px" color="gray">
                                  {data.manufacturername_str}
                                </Text>
                                <Text fontSize="16px">{data.pn}</Text>
                              </Box>
                              {data.source === "pandaparts" ? (
                                ""
                              ) : (
                                <Text>{lifecycle(data.LC)}</Text>
                              )}

                              <Text className="search_list_data_desc">
                                {description(data)}
                              </Text>
                            </Box>
                          </Box>
                          <Box className="search-list_content-dataSheetBox search-list__product">
                            <Box className="search-list__contents-provider">
                              <Text color="gray" paddingRight="5px">
                                컨텐츠 제공:
                              </Text>
                              <Text color="black">
                                {capitalize(data.source)}
                              </Text>
                            </Box>
                            {data.datasheet ? (
                              <Link href={data.datasheet} isExternal={true}>
                                <Box className="datasheet flex-center search-list__produc">
                                  <FontAwesomeIcon
                                    className="datasheet_icon"
                                    icon={faFilePdf}
                                  />
                                  데이터시트
                                </Box>
                              </Link>
                            ) : (
                              ""
                            )}
                          </Box>
                        </Box>
                        {/*==================== 가격정보 리스트 시작 =========================*/}
                        <List className="search_lists_result pc">
                          {data.price.length > 0
                            ? data.price.map((pics) => (
                                <ListItem className="search_list_item">
                                  {/* 로고 및 링크 연결 시작 */}
                                  <Box className="search_item_name">
                                    {/* 하단 5가지 조건은 search.js 에서 27번째 export const goto 와 일치 한다 */}
                                    {/* 파트너 -> 컴바인 견적요청하기 */}
                                    {pics.source === "partner" ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          onClick={() =>
                                            CombineBotAsked(isLogin, data, pics)
                                          }
                                        >
                                          {logo(pics)}
                                        </Link>
                                      </Box>
                                    ) : /* 판다파츠인데 재고공유 -> 컴바인 견적 문의하기*/
                                    pics.source === "pandaparts" &&
                                      pics.soldout === 2 ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          onClick={() =>
                                            CombineBotAsked(isLogin, data, pics)
                                          }
                                        >
                                          <img src="/images/brand/search/partner_logo.png" />
                                        </Link>
                                      </Box>
                                    ) : // 판다파츠인데 백오더 -> 상품 링크 연결 (백오더 전용 몰뷰)
                                    pics.source === "pandaparts" &&
                                      pics.soldout === 1 ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          href={`/parts/mallview/${pics.it_id}`}
                                        >
                                          {logo(pics)}
                                        </Link>
                                      </Box>
                                    ) : /* 판다파츠가 아닌 경우 인데 재고가 없거나 가격이 없는 경우*/
                                    Number(pics.item_price) === 0 ||
                                      Number(pics.stock) === 0 ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          href={`/parts/view/ON${pics.stock_no}`}
                                        >
                                          {logo(pics)}
                                        </Link>
                                      </Box>
                                    ) : /* 판다파츠이면서 마켓플레이스가 아닌 경우 판다파츠 파트너스가 나온다 */
                                    pics.source === "pandaparts" &&
                                      pics.isMarketPlace === false ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          href={`/parts/mallview/${pics.it_id}`}
                                        >
                                          {logo(pics)}
                                        </Link>
                                      </Box>
                                    ) : /* 판다파츠이면서 마켓플레이스인 경우 판다파츠 파트너스가 나온다 */
                                    pics.source === "pandaparts" &&
                                      pics.isMarketPlace === true ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          href={`/parts/mallview/${pics.it_id}`}
                                        >
                                          <img src="/images/brand/search/partner_logo.png" />
                                        </Link>
                                      </Box>
                                    ) : pics.source !== "digikey" &&
                                      data.manufacturer
                                        .toLowerCase()
                                        .includes("analog device") ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          onClick={() =>
                                            CombineBotAsked(isLogin, data, pics)
                                          }
                                        >
                                          {logo(pics)}
                                        </Link>
                                      </Box>
                                    ) : (
                                      /* 판다파츠가 아닌 경우 */
                                      <Box className="search_item_logo">
                                        <Link
                                          href={`/parts/view/PD${pics.stock_no}`}
                                        >
                                          {logo(pics)}
                                        </Link>
                                      </Box>
                                    )}

                                    <Box className="search_item_cnt">
                                      {/* 로고 및 링크 연결 끝 */}
                                      {/* 재고 표시 시작 */}
                                      {/* 백오더인 경우 -> 재고 표시 0 */}

                                      <Box className="search_num_box">
                                        {pics.soldout === 1 ? (
                                          <Box className="search_item_num">
                                            <Text>
                                              재고 <strong>0</strong>
                                            </Text>
                                          </Box>
                                        ) : (
                                          // 그 외 기타  -> 보하고 있는 재고 표시
                                          <Box className="search_item_num">
                                            <Text>
                                              재고{" "}
                                              <strong>
                                                {pics.stock.toLocaleString()}{" "}
                                              </strong>
                                            </Text>
                                          </Box>
                                        )}
                                        {/* 재고 표시 끝 */}
                                      </Box>
                                    </Box>
                                  </Box>
                                  {/* 패키징 시작 */}
                                  <Box className="search_package">
                                    <Box className="search_item_package">
                                      {pics.packaging === "" ? (
                                        <Text>
                                          {/* <FontAwesomeIcon
                                            icon={faMinus}
                                          ></FontAwesomeIcon> */}
                                          <i className="xi-minus"></i>
                                        </Text>
                                      ) : (
                                        <Text>{pics.packaging}</Text>
                                      )}
                                    </Box>
                                  </Box>
                                  {/* 패키징 끝 */}

                                  {/* 상품 가격 시작 */}
                                  <Box className="search_item_prices">
                                    <Box className="search_item_price">
                                      <Box className="search_price_min">
                                        <Box className="one">
                                          {pics.moq.toLocaleString()}개
                                        </Box>

                                        {/* 파트너사 & 가격이 0 이거나 재고공유인 상품일 경우 -> 견적가로 표기 */}
                                        {(pics.source === "partner" &&
                                          pics.price === 0) ||
                                        pics.soldout === 2 ? (
                                          <Box className="search_item_special">
                                            특가제공
                                          </Box>
                                        ) : (
                                          // 그 외 모든 상품인 경우
                                          <Box className="search_one_price">
                                            <b>₩</b>
                                            <span>
                                              {/* ======  item price가 있을 경우 item price 적용 */}
                                              {pics.source == "pandaparts" &&
                                              pics.item_price !== undefined &&
                                              pics.item_price !== 0
                                                ? pics.item_price.toLocaleString()
                                                : pics.price.toLocaleString()}
                                            </span>
                                          </Box>
                                        )}
                                      </Box>
                                      {/* 재고공유 상품인 경우 -> 회원혜택가가 표시 되지 않는다. */}
                                      {pics.soldout === 2 ? (
                                        ""
                                      ) : (
                                        <Box className="search_price_user">
                                          <Box className="special">
                                            회원혜택가
                                          </Box>
                                          {pics.source === "partner" &&
                                          pics.hook_price === 0 ? (
                                            <Text textAlign="right!important"></Text>
                                          ) : (
                                            <Box className="search_special_price">
                                              {/* ======  item price가 있을 경우 item price 적용 */}
                                              <b>₩</b>
                                              <span>
                                                {pics.source == "pandaparts" &&
                                                pics.item_price !== undefined &&
                                                pics.item_price !== 0
                                                  ? pics.item_hook_price.toLocaleString()
                                                  : pics.hook_price.toLocaleString()}
                                              </span>
                                            </Box>
                                          )}
                                        </Box>
                                      )}
                                      {/* 가격 정보 시작 */}
                                    </Box>
                                  </Box>

                                  <Box className="search_item_info">
                                    {/* 상품 가격 끝 */}
                                    {/* 상품 위치 시작 */}
                                    <Box className="search_item_location">
                                      <div>
                                        <span>{pics.location}</span>
                                        {pics.source == "pandaparts" &&
                                        pics.location == "국내" ? (
                                          <Box className="search_item_right">
                                            <span>바로출고</span>
                                          </Box>
                                        ) : (
                                          // 바로 출고가 아닌 경우 -> 표시 없음
                                          ""
                                        )}
                                      </div>
                                      {/*  바로출고 시작*/}
                                      {/* 판다파츠 이면서 국내 재고인 경우만 바로 출고 표기 */}

                                      {/*  바로출고 끝*/}
                                      {/* 상품 위치 끝 */}
                                      {/* 입고날짜 시작 */}
                                      <Box className="search_location_date">
                                        {pics.soldout === 1 ? (
                                          <>
                                            <Box className="search_exact_date">
                                              <Text>입고시</Text>
                                              <Text color="#E53E3E">
                                                출고 예정
                                              </Text>
                                            </Box>
                                          </>
                                        ) : (
                                          <Box className="search_exact_date">
                                            {period(pics)}
                                          </Box>
                                        )}
                                      </Box>
                                    </Box>
                                  </Box>
                                  {/* 입고날짜 끝 */}
                                  {/* 주문버튼 시작 */}
                                  {pics.soldout === 1 ? (
                                    <Box className="search_item_buy">
                                      <Box
                                        textAlign="center"
                                        className="search_item_button"
                                      >
                                        <a
                                          className="back_order"
                                          textAlign="center"
                                          href={`/parts/mallview/${pics.it_id}`}
                                        >
                                          Back-Order
                                        </a>
                                      </Box>
                                    </Box>
                                  ) : pics.soldout === 2 ? (
                                    <Box className="search_item_buy">
                                      <Box
                                        textAlign="center"
                                        className="search_item_button"
                                      >
                                        <Link
                                          className="flex-center ask"
                                          textAlign="center"
                                          onClick={() =>
                                            CombineBotAsked(isLogin, data, pics)
                                          }
                                        >
                                          판다봇 견적요청
                                        </Link>
                                      </Box>
                                    </Box>
                                  ) : (
                                    <Box className="search_item_buy">
                                      <Box
                                        textAlign="center"
                                        className="search_item_button"
                                      >
                                        <Goto
                                          pics={pics}
                                          data={data}
                                          isLoginCheck={isLogin}
                                          keyword={keyword}
                                        />
                                      </Box>
                                    </Box>
                                  )}
                                  {/* 주문버튼 끝 */}
                                </ListItem>
                              ))
                            : ""}
                        </List>

                        <List className="search_lists_result mobile">
                          {data.price.length > 0
                            ? data.price.map((pics) => (
                                <ListItem className="search_list_item">
                                  {/* 로고 및 링크 연결 시작 */}
                                  <Box className="search_item_logo_mobile">
                                    {/* 하단 5가지 조건은 search.js 에서 27번째 export const goto 와 일치 한다 */}
                                    {/* 파트너 -> 컴바인 견적요청하기 */}
                                    {pics.source === "partner" ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          onClick={() =>
                                            CombineBotAsked(isLogin, data, pics)
                                          }
                                        >
                                          {logo(pics)}
                                        </Link>
                                      </Box>
                                    ) : /* 판다파츠인데 재고공유 -> 컴바인 견적 문의하기*/
                                    pics.source === "pandaparts" &&
                                      pics.soldout === 2 ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          onClick={() =>
                                            CombineBotAsked(isLogin, data, pics)
                                          }
                                        >
                                          <img src="/images/brand/search/partner_logo.png" />
                                        </Link>
                                      </Box>
                                    ) : // 판다파츠인데 백오더 -> 상품 링크 연결 (백오더 전용 몰뷰)
                                    pics.source === "pandaparts" &&
                                      pics.soldout === 1 ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          href={`/parts/mallview/${pics.it_id}`}
                                        >
                                          {logo(pics)}
                                        </Link>
                                      </Box>
                                    ) : /* 판다파츠가 아닌 경우 인데 재고가 없거나 가격이 없는 경우*/
                                    Number(pics.item_price) === 0 ||
                                      Number(pics.stock) === 0 ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          href={`/parts/view/ON${pics.stock_no}`}
                                        >
                                          {logo(pics)}
                                        </Link>
                                      </Box>
                                    ) : /* 판다파츠이면서 마켓플레이스가 아닌 경우 판다파츠 파트너스가 나온다 */
                                    pics.source === "pandaparts" &&
                                      pics.isMarketPlace === false ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          href={`/parts/mallview/${pics.it_id}`}
                                        >
                                          {logo(pics)}
                                        </Link>
                                      </Box>
                                    ) : /* 판다파츠이면서 마켓플레이스인 경우 판다파츠 파트너스가 나온다 */
                                    pics.source === "pandaparts" &&
                                      pics.isMarketPlace === true ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          href={`/parts/mallview/${pics.it_id}`}
                                        >
                                          <img src="/images/brand/search/partner_logo.png" />
                                        </Link>
                                      </Box>
                                    ) : pics.source !== "digikey" &&
                                      data.manufacturer
                                        .toLowerCase()
                                        .includes("analog device") ? (
                                      <Box className="search_item_logo">
                                        <Link
                                          onClick={() =>
                                            CombineBotAsked(isLogin, data, pics)
                                          }
                                        >
                                          {logo(pics)}
                                        </Link>
                                      </Box>
                                    ) : (
                                      /* 판다파츠가 아닌 경우 */
                                      <Box className="search_item_logo">
                                        <Link
                                          href={`/parts/view/PD${pics.stock_no}`}
                                        >
                                          {logo(pics)}
                                        </Link>
                                      </Box>
                                    )}
                                  </Box>

                                  <Box className="search_item_package_mobile">
                                    <Box className="search_item_package_m">
                                      <Box>
                                        <span>Package :</span>
                                        {pics.packaging === "" ||
                                        pics.packaging === "undefined" ||
                                        pics.packaging === "null" ? (
                                          <>
                                            <Text>
                                              <i className="xi-minus"></i>
                                            </Text>
                                          </>
                                        ) : (
                                          <>
                                            <Text>{pics.packaging}</Text>
                                          </>
                                        )}
                                      </Box>
                                    </Box>
                                  </Box>

                                  <Box className="search_item_cnt_mobile">
                                    <Box>
                                      {pics.soldout === 1 ? (
                                        <>
                                          <span>재고</span>
                                          <Text>
                                            <strong>0</strong>
                                          </Text>
                                        </>
                                      ) : (
                                        // 그 외 기타  -> 보하고 있는 재고 표시
                                        <>
                                          <span>재고 :</span>
                                          <Text>
                                            <strong>
                                              {pics.stock.toLocaleString()}
                                            </strong>
                                          </Text>
                                        </>
                                      )}
                                      {/* 재고 표시 끝 */}
                                    </Box>
                                  </Box>

                                  {/* 상품 가격 시작 */}
                                  <Box className="search_item_prices_mobile">
                                    <Box className="prices_one">
                                      <Box className="prices_one_base">
                                        {pics.moq.toLocaleString()}개
                                      </Box>

                                      {/* 파트너사 & 가격이 0 이거나 재고공유인 상품일 경우 -> 견적가로 표기 */}
                                      {(pics.source === "partner" &&
                                        pics.price === 0) ||
                                      pics.soldout === 2 ? (
                                        <>
                                          <Box className="prices_one_result special">
                                            특가제공
                                          </Box>
                                          <FontAwesomeIcon
                                            icon={faStar}
                                          ></FontAwesomeIcon>
                                        </>
                                      ) : (
                                        // 그 외 모든 상품인 경우
                                        <Box className="prices_one_result">
                                          <b>₩</b>
                                          <span>
                                            {/* ======  item price가 있을 경우 item price 적용 */}
                                            {pics.source == "pandaparts" &&
                                            pics.item_price !== undefined &&
                                            pics.item_price !== 0
                                              ? pics.item_price.toLocaleString()
                                              : pics.price.toLocaleString()}
                                          </span>
                                        </Box>
                                      )}
                                    </Box>
                                    {/* 재고공유 상품인 경우 -> 회원혜택가가 표시 되지 않는다. */}
                                    {pics.soldout === 2 ? (
                                      ""
                                    ) : (
                                      <Box className="prices_member">
                                        <Box className="prices_member_base">
                                          회원혜택가
                                        </Box>
                                        {pics.source === "partner" &&
                                        pics.hook_price === 0 ? (
                                          <Box className="prices_member_result"></Box>
                                        ) : (
                                          <Box className="prices_member_result">
                                            {/* ======  item price가 있을 경우 item price 적용 */}
                                            <b>₩</b>
                                            <span>
                                              {pics.source == "pandaparts" &&
                                              pics.item_price !== undefined &&
                                              pics.item_price !== 0
                                                ? pics.item_hook_price.toLocaleString()
                                                : pics.hook_price.toLocaleString()}
                                            </span>
                                            <FontAwesomeIcon
                                              icon={faStar}
                                            ></FontAwesomeIcon>
                                          </Box>
                                        )}
                                      </Box>
                                    )}
                                    {/* 가격 정보 시작 */}
                                  </Box>

                                  <Box className="search_item_delivery_mobile">
                                    <Box className="delivery_location">
                                      <span>{pics.location}</span>
                                      {pics.source == "pandaparts" &&
                                      pics.location == "국내" ? (
                                        <>
                                          <span className="rightNow">
                                            바로출고
                                          </span>
                                          <FontAwesomeIcon
                                            icon={faTruck}
                                          ></FontAwesomeIcon>
                                        </>
                                      ) : (
                                        ""
                                      )}
                                    </Box>

                                    <Box className="delivery_date">
                                      {pics.soldout === 1 ? (
                                        <>
                                          <>
                                            <Text>입고시</Text>
                                            <Text className="expected">
                                              출고 예정
                                            </Text>
                                          </>
                                        </>
                                      ) : (
                                        <Box>{period(pics)}</Box>
                                      )}
                                    </Box>
                                  </Box>

                                  {/* 입고날짜 끝 */}
                                  {/* 주문버튼 시작 */}
                                  {pics.soldout === 1 ? (
                                    <Box className="search_item_btn_mobile">
                                      <Box
                                        textAlign="center"
                                        className="search_item_button"
                                      >
                                        <a
                                          className="back_order"
                                          textAlign="center"
                                          href={`/parts/mallview/${pics.it_id}`}
                                        >
                                          Back-Order
                                        </a>
                                      </Box>
                                    </Box>
                                  ) : pics.soldout === 2 ? (
                                    <Box className="search_item_btn_mobile">
                                      <Box
                                        textAlign="center"
                                        className="search_item_button"
                                      >
                                        <Link
                                          className="flex-center ask"
                                          textAlign="center"
                                          onClick={() =>
                                            CombineBotAsked(isLogin, data, pics)
                                          }
                                        >
                                          판다봇 견적요청
                                        </Link>
                                      </Box>
                                    </Box>
                                  ) : (
                                    <Box className="search_item_btn_mobile">
                                      <Box
                                        textAlign="center"
                                        className="search_item_button"
                                      >
                                        <Goto
                                          pics={pics}
                                          data={data}
                                          isLoginCheck={isLogin}
                                          keyword={keyword}
                                        />
                                      </Box>
                                    </Box>
                                  )}
                                  {/* 주문버튼 끝 */}
                                </ListItem>
                              ))
                            : ""}
                        </List>
                        {/*==================== 가격정보 리스트 끝 =========================*/}
                      </ListItem>
                    ) : (
                      ""
                    )
                  )
                ) : (
                  <Box></Box>
                )}
              </List>
            </Box>
          </Box>
          {/* ============ 검색결과 데이터가 없을때  ============*/}

          <Box className={noneSearchShow ? "search" : "search-hidden"}>
            <Center>
              <Box className="noneSearch">
                <Image className="noneSearch-img" src="/images/warning 1.png" />
                <Text className="noneSearch-result">검색 결과가 없습니다.</Text>
                <Text>부품번호가 정확한지 확인해보세요.</Text>
                <Text>정확하다면 별도의 견적요청를 해보세요 </Text>
                <Link
                  _hover={{ bg: "#71717b" }}
                  onClick={() => {
                    const baseUrl = `/estimate/quote_request?it_name=${keyword}`;
                    const loginUrl = `/auth/login?before=${baseUrl}`;
                    window.location.href = isLogin === "0" ? loginUrl : baseUrl;
                  }}
                  className={`flex-center`}
                  style={{
                    margin: "30px 5px",
                    padding: "10px 20px",
                    borderRadius: "999px",
                    color: "#fff",
                    backgroundColor: "#111",
                    fontWeight: "bold",
                    fontSize: "14px",
                    cursor: "pointer",
                  }}
                >
                  <Box>판다봇 견적요청</Box>
                </Link>
              </Box>
            </Center>
          </Box>
          {/* ============ 검색결과 에러가 생길때  ============*/}
          <Box className={searchError ? "search" : "search-hidden"}>
            <Center>
              <Box className="noneSearch">
                <Image className="noneSearch-img" src="/images/warning 1.png" />
                <Text className="noneSearch-result">검색에러</Text>
                <Text>부품번호가 정확한지 확인해보세요.</Text>
                <Text>정확하다면 별도의 견적요청를 해보세요 </Text>
                <Link
                  onClick={() => {
                    const baseUrl = `/estimate/quote_request?it_name=${keyword}`;
                    const loginUrl = `/auth/login?before=${baseUrl}`;
                    window.location.href = isLogin === "0" ? loginUrl : baseUrl;
                  }}
                  className={`flex-center`}
                  style={{
                    margin: "30px 5px",
                    padding: "10px 20px",
                    borderRadius: "999px",
                    color: "#fff",
                    backgroundColor: "#111",
                    fontWeight: "bold",
                    fontSize: "14px",
                    cursor: "pointer",
                  }}
                  _hover={{ bg: "#71717b" }}
                >
                  <Box>판다봇 견적요청</Box>
                </Link>
              </Box>
            </Center>
          </Box>
        </Box>
      </BaseLayout>
    </>
  );
}
