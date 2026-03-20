/* eslint-disable @next/next/no-html-link-for-pages */
import {
  Box,
  Text,
  Image,
  Center,
  RadioGroup,
  Radio,
  ThemeProvider,
  theme,
  Link,
} from "@chakra-ui/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useState, useEffect, useCallback } from "react";
import {
  faFilePdf,
  faBars,
  faTable,
  faTruck,
  faStar,
} from "@fortawesome/free-solid-svg-icons";
import Pagination from "react-js-pagination";
import Route from "../../components/common/route";
import SwiperCore, { EffectFade, Navigation } from "swiper";
import { useRouter } from "next/router";
SwiperCore.use([Navigation, EffectFade]);
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import "swiper/css/effect-fade";
import { GetCookie } from "../../provider/common";
import Select from "react-select";
import { getEstimateDataCnt } from "../../pages/api/estimate";

import Header from "../../components/en/header";
import Footer from "../../components/en/footer";
import NavEnglish from "../../components/en/nav";

//견적바구니 개수 추가
import { useRecoilState } from "recoil";
import { estimateCntState } from "../../atoms/state";

export default function Category() {
  const router = useRouter();
  const axios = require("axios").default;
  const { keyword } = router.query;

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [totalCount, setTotalCount] = useState("");
  const [data, setData] = useState("");
  const [noneSearchShow, setNoneSearchShow] = useState(false);

  const [btnActive, setBtnActive] = useState("square");
  const [isLoginCheck, setIsLoginCheck] = useState("");

  const [category, setCategory] = useState("18");
  const [sequence, setSequence] = useState("new");
  const [byName, setByName] = useState("it_time");
  const [bySort, setBySort] = useState("DESC");
  const [options, setOptions] = useState("");
  const [industry, setIndustry] = useState("");
  const [selectedManufacturer, setSelectedManufacturer] = useState(null);

  const [estimateCnt, setEstimateCnt] = useRecoilState(estimateCntState);

  const [search, setSearch] = useState("");

  useEffect(() => {
    showCnt();
    handleLoginCheck();

    showCnt();

    if (keyword) {
      getData(encodeURIComponent(keyword.trim()));
      setSearch(keyword.trim());
    } else {
      getData();
    }
  }, [keyword, page]);

  const showCnt = async () => {
    const estimateCnt = await getEstimateDataCnt();
    setEstimateCnt(estimateCnt);
  };

  const getData = async (searchKeyword) => {
    if (searchKeyword) {
      const URL = `${process.env.PANDA_API_URL}/api/mall/getMarketPlace?page=${page}&offset=20&keyword=${searchKeyword}&caid=18&orderbyname=it_time&orderbysort=DESC&manufacturer=`;
      const res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
        },
      });
      setData(res.data.data);
      setTotalCount(res.data.data_length);
    } else {
      let URL = `${
        process.env.PANDA_API_URL
      }/api/mall/getMarketPlace?page=${page}&offset=${perPage}&keyword=${encodeURIComponent(
        search
      )}&caid=${category}&orderbyname=${byName}&orderbysort=${bySort}&manufacturer=${industry}`;
      let Res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
        },
      });
      setData(Res.data.data);
      setTotalCount(Res.data.data_length);
    }

    let manufactureURL =
      process.env.PANDA_API_URL + "/api/mall/marketplaceManufacturer";
    let manufactureRes = await axios.get(manufactureURL, {
      headers: {
        "content-type": "application/json",
      },
    });

    setOptions(manufactureRes.data.data);
  };

  // 현재 페이지 나타내는 함수
  const handlePageChange = (page) => {
    window.scrollTo(0, 400);
    setPage(page);
  };

  const checkCategory = async (e) => {
    // 카테고리가 변경될때마다 page 수는 1로 초기화
    setCategory(e);
    setPage(1);
    let URL = `${
      process.env.PANDA_API_URL
    }/api/mall/getMarketPlace?page=1&offset=${perPage}&keyword=${encodeURIComponent(
      search
    )}&caid=${e}&orderbyname=${byName}&orderbysort=${bySort}&manufacturer=${industry}`;
    let Res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
      },
    });
    setData(Res.data.data);
    setTotalCount(Res.data.data_length);
  };

  const checkSequence = async (e) => {
    if (e === "new") {
      setSequence("new");
      setByName("it_time");
      setBySort("DESC");
      let URL = `${
        process.env.PANDA_API_URL
      }/api/mall/getMarketPlace?page=${page}&offset=${perPage}&keyword=${encodeURIComponent(
        search
      )}&caid=${category}&orderbyname=it_time&orderbysort=DESC&manufacturer=${industry}`;
      let Res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
        },
      });
      setData(Res.data.data);
      setTotalCount(Res.data.data_length);
    } else if (e === "name_first") {
      setSequence("name_first");
      setByName("it_name");
      setBySort("ASC");
      let URL = `${
        process.env.PANDA_API_URL
      }/api/mall/getMarketPlace?page=${page}&offset=${perPage}&keyword=${encodeURIComponent(
        search
      )}&caid=${category}&orderbyname=it_name&orderbysort=ASC&manufacturer=${industry}`;
      let Res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
        },
      });
      setData(Res.data.data);
      setTotalCount(Res.data.data_length);
    } else if (e === "name_last") {
      setSequence("name_last");
      setByName("it_name");
      setBySort("DESC");
      let URL = `${
        process.env.PANDA_API_URL
      }/api/mall/getMarketPlace?page=${page}&offset=${perPage}&keyword=${encodeURIComponent(
        search
      )}&caid=${category}&orderbyname=it_name&orderbysort=DESC&manufacturer=${industry}`;
      let Res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
        },
      });
      setData(Res.data.data);
      setTotalCount(Res.data.data_length);
    }
  };

  const handleLoginCheck = async () => {
    const isLogin = await GetCookie("isLogin");
    setIsLoginCheck(isLogin);
  };

  const selectIndustry = async (e) => {
    setIndustry(e.value);
    await reactselect2fixed(e);
    let URL = `${
      process.env.PANDA_API_URL
    }/api/mall/getMarketPlace?page=${page}&offset=${perPage}&keyword=${encodeURIComponent(
      search
    )}&caid=${category}&orderbyname=it_name&orderbysort=DESC&manufacturer=${
      e.value
    }`;
    let Res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
      },
    });
    setData(Res.data.data);
    setTotalCount(Res.data.data_length);
  };

  // 제조사가 선택했을때 사라지는것 대비해서 고정하는 로직 추가
  const reactselect2fixed = async (e) => {
    // 최초에
    const defaultOption = options.find((opt) => opt.value === e.value);
    setSelectedManufacturer(defaultOption);
  };

  const MyComponent = () => (
    <Select
      options={options}
      value={selectedManufacturer}
      onChange={selectIndustry}
    />
  );

  const combineBotAsked = async (datum) => {
    // 로그인이 되어있지 않더라도 상세를 볼수 있게 한다. 이유는 구글 크롬에서 가져오기 위함
    const basePath = "/en/parts/inventory/" + datum.it_id;
    router.push(basePath);
  };

  const gotoLogin = async (keyword) => {
    // 미로그인이면
    if (isLoginCheck === "0") {
      const basePath =
        "en/auth/login?before=/en/estimate/request?type=manual&" + keyword;
      router.push(basePath);
      return;
    }
    const basePath = "/en/estimate/request?type=manual&" + keyword;
    router.push(basePath);
    return;
  };

  // 몰뷰로 이동할 것인가? 컴바인봇 견적 문의하기로 할 것이냐?
  const isShoppingmallOrCombineBot = async (datum) => {
    if (datum.it_soldout === 2) {
      // await combineBotAsked(datum);
      router.push(`/en/parts/inventory/${datum.it_id}`);
    } else {
      //쇼핑몰소개
      router.push(`/en/parts/mallview/${datum.it_id}`);
    }
  };

  return (
    <>
      <ThemeProvider
        theme={theme}
        style={{
          position: "relative",
        }}
      >
        <Header />
        <div>
          <Box className="mallCategory_wrap market_en">
            <>
              <Box className="mallCategory-banner">
                <Link href="/en/seller/event" passHref>
                  <img
                    className="pc"
                    src="../images/en/marketplace_pc.png"
                    width="100%"
                    height="auto"
                  />

                  <img
                    className="mobile"
                    src="../images/mobile//marketplace_en_introduce_mobile.png"
                    width="100%"
                    height="auto"
                  />
                </Link>
              </Box>

              <Box className="market-category-title">
                <Box className="category_list_btn_en">
                  <ul>
                    <li>
                      <button
                        className={btnActive === "square" ? "active" : ""}
                        onClick={() => setBtnActive("square")}
                      >
                        <FontAwesomeIcon
                          className="datasheet_icon"
                          icon={faTable}
                        />{" "}
                      </button>
                    </li>
                    <li>
                      <button
                        className={btnActive === "list" ? "active" : ""}
                        onClick={() => setBtnActive("list")}
                      >
                        <FontAwesomeIcon
                          className="datasheet_icon"
                          icon={faBars}
                        />{" "}
                      </button>
                    </li>
                  </ul>
                </Box>
              </Box>
              <Box className="marketPlace marketPlace_en">
                <Box className="marketPlace_category en">
                  <Box className="idx_market_condition_category">
                    <h3>CATEGORY</h3>
                    <RadioGroup
                      defaultValue="18"
                      onChange={checkCategory}
                      value={category}
                      className="category_radio"
                    >
                      <Radio value="18">All</Radio>
                      <Radio value="1800">Mobility</Radio>
                      <Radio value="1801">Robotics</Radio>
                      <Radio value="1802">Defense</Radio>
                      <Radio value="1803">Other</Radio>
                    </RadioGroup>
                  </Box>
                  <Box className="idx_market_condition_sort">
                    <h3>SORT BY</h3>
                    <RadioGroup
                      defaultValue="new"
                      onChange={checkSequence}
                      value={sequence}
                      className="sort_radio"
                    >
                      <Radio value="new">Newest</Radio>
                      <Radio value="name_first">Alphabetical: A to Z</Radio>
                      <Radio value="name_last">Alphabetical: Z to A</Radio>
                    </RadioGroup>
                  </Box>

                  <Box>
                    <h3>BRANDS</h3>
                    <MyComponent></MyComponent>
                  </Box>
                </Box>
                {totalCount > 0 ? (
                  <Box className="marketPlace_box">
                    <Box>
                      <>
                        {btnActive === "list" ? (
                          //  table / list 형식
                          <>
                            <Box className="idx_market_table en list">
                              <Box className="idx_market_table_header">
                                <Box className="idx_market_table_header_info">
                                  Part Number
                                </Box>
                                <Box className="idx_market_table_header_cnt">
                                  Stock
                                </Box>
                                <Box></Box>
                                <Box></Box>
                              </Box>
                              <ul>
                                {data
                                  ? data.map((datum) => (
                                      <li className="idx_market_table_item">
                                        <Box className="idx_market_item_info">
                                          <Box className="idx_market_item_img">
                                            <Link
                                              onClick={() =>
                                                isShoppingmallOrCombineBot(
                                                  datum
                                                )
                                              }
                                              className="category_market_img"
                                            >
                                              {" "}
                                              <Image
                                                src={
                                                  datum.it_img1
                                                    ? datum.it_img1
                                                    : datum.it_img2
                                                    ? datum.it_img2
                                                    : "/images/no_img.png"
                                                }
                                                width="100%"
                                                height="auto"
                                              />
                                            </Link>
                                          </Box>
                                          <Box className="idx_market_item_names">
                                            <Link
                                              onClick={() =>
                                                isShoppingmallOrCombineBot(
                                                  datum
                                                )
                                              }
                                            >
                                              <p>{datum.it_brand}</p>
                                              <strong>{datum.it_name}</strong>
                                              <span>{datum.it_basic}</span>
                                            </Link>
                                          </Box>
                                        </Box>

                                        <Box className="idx_market_item_cnt">
                                          <>
                                            {datum.it_soldout === 1 ? (
                                              <p className="category_market_number">
                                                <b>Stock</b>
                                                <span>0</span>
                                                <b className="unit"></b>
                                              </p>
                                            ) : (
                                              <p className="category_market_number">
                                                <b>Stock</b>
                                                <span>
                                                  {datum.it_stock_qty.toLocaleString()}{" "}
                                                </span>
                                                <b className="unit"></b>
                                              </p>
                                            )}
                                          </>
                                        </Box>

                                        <Box className="idx_market_item_notice">
                                          <>
                                            {" "}
                                            {datum.it_soldout === 2 ? (
                                              <Box>
                                                <p className="rightNow">
                                                  Fast Delivery{" "}
                                                  <FontAwesomeIcon
                                                    icon={faTruck}
                                                  ></FontAwesomeIcon>
                                                </p>
                                                <p className="specialPrice">
                                                  Special Offer
                                                  <FontAwesomeIcon
                                                    icon={faStar}
                                                  ></FontAwesomeIcon>
                                                </p>
                                              </Box>
                                            ) : (
                                              <Box className="market_item_prices">
                                                <p className="price_before">
                                                  ₩
                                                  <span>
                                                    {datum.prices[0].it_price_before.toLocaleString()}
                                                  </span>
                                                </p>
                                                <p className="price_after">
                                                  On Sale : ₩
                                                  <span>
                                                    {datum.prices[0].it_price.toLocaleString()}
                                                  </span>
                                                </p>
                                              </Box>
                                            )}
                                          </>
                                        </Box>

                                        <Box className="idx_market_item_btns">
                                          {datum.it_origin === null ||
                                          datum.it_origin === "null" ||
                                          datum.it_origin === "" ||
                                          datum.it_origin === undefined ||
                                          datum.it_origin === "undefined" ? (
                                            <Box className="data_sheet non">
                                              <Link isExternal="true">
                                                <FontAwesomeIcon
                                                  className="datasheet_icon"
                                                  icon={faFilePdf}
                                                />
                                                Datasheet
                                              </Link>
                                            </Box>
                                          ) : (
                                            <Box className="data_sheet">
                                              <Link
                                                href={datum.it_origin}
                                                isExternal="true"
                                              >
                                                <FontAwesomeIcon
                                                  className="datasheet_icon"
                                                  icon={faFilePdf}
                                                />
                                                Datasheet
                                              </Link>
                                            </Box>
                                          )}
                                          <Box className="buy_btn">
                                            {datum.it_soldout === 1 ? (
                                              <a
                                                className="back_order"
                                                href={`/parts/mallview/${datum.it_id}`}
                                              >
                                                Back-Order
                                              </a>
                                            ) : datum.it_soldout === 2 ? (
                                              <Box
                                                className="quote"
                                                onClick={() =>
                                                  combineBotAsked(datum)
                                                }
                                              >
                                                Send RFQ
                                              </Box>
                                            ) : (
                                              <a
                                                className="cart"
                                                href={`/parts/mallview/${datum.it_id}`}
                                              >
                                                Proceed to Purchase
                                              </a>
                                            )}
                                          </Box>
                                        </Box>
                                      </li>
                                    ))
                                  : ""}
                              </ul>
                            </Box>
                          </>
                        ) : btnActive === "square" ? (
                          // grid 형식
                          <>
                            <Box className="grid mallCategory-list_container">
                              <Box className="mallCategory-list_wrap en">
                                {data
                                  ? data.map((datum) => (
                                      <Box className="mallCategory-grid_product">
                                        <Link
                                          onClick={() =>
                                            isShoppingmallOrCombineBot(datum)
                                          }
                                        >
                                          <Box className="mallCategory-grid_product_img">
                                            <Image
                                              src={
                                                datum.it_img1
                                                  ? datum.it_img1
                                                  : datum.it_img2
                                                  ? datum.it_img2
                                                  : "/images/en/no_img.png"
                                              }
                                            />
                                          </Box>
                                        </Link>
                                        <Box className="mallCategory-grid_content">
                                          <Text className="mallCategory-grid_product_name">
                                            <span> {datum.it_brand}</span>
                                            <span>{datum.it_name}</span>
                                            <span>{datum.it_basic}</span>
                                            <a></a>
                                          </Text>
                                          <Text className="market_stock_en">
                                            {datum.it_soldout === 1 ? (
                                              <span>
                                                Stock <b>0</b>
                                              </span>
                                            ) : (
                                              <span>
                                                Stock
                                                <b>
                                                  {datum.it_stock_qty.toLocaleString()}{" "}
                                                </b>
                                              </span>
                                            )}

                                            {datum.it_soldout === 2 ? (
                                              <>
                                                <>
                                                  <span
                                                    style={{ height: "20px" }}
                                                  ></span>
                                                  <span
                                                    style={{
                                                      textDecoration: "none",
                                                      display: "flex",
                                                    }}
                                                  >
                                                    <span className="market_fast_en">
                                                      Fast Delivery
                                                    </span>
                                                    <span className="market_special_en">
                                                      Special Offer
                                                    </span>
                                                  </span>
                                                </>
                                              </>
                                            ) : (
                                              <>
                                                {" "}
                                                <span>
                                                  ₩
                                                  {Math.round(
                                                    datum.it_price * 0.03 +
                                                      datum.it_price
                                                  ).toLocaleString()}
                                                </span>
                                                <span>
                                                  On Sale: ₩
                                                  {datum.it_price.toLocaleString()}
                                                </span>
                                              </>
                                            )}
                                          </Text>
                                        </Box>
                                        <Box className="mallCategory-grid_product_link">
                                          {datum.it_origin === null ||
                                          datum.it_origin === "null" ||
                                          datum.it_origin === "" ||
                                          datum.it_origin === undefined ||
                                          datum.it_origin === "undefined" ? (
                                            <Link
                                              className="non-dataSheet"
                                              isExternal="true"
                                            >
                                              <Box className="datasheet">
                                                <FontAwesomeIcon
                                                  className="datasheet_icon"
                                                  icon={faFilePdf}
                                                />
                                                Datasheet
                                              </Box>
                                            </Link>
                                          ) : (
                                            <Link
                                              href={datum.it_origin}
                                              isExternal="true"
                                            >
                                              <Box className="datasheet">
                                                <FontAwesomeIcon
                                                  className="datasheet_icon"
                                                  icon={faFilePdf}
                                                />
                                                Datasheet
                                              </Box>
                                            </Link>
                                          )}

                                          {datum.it_soldout === 1 ? (
                                            <Route
                                              text="Back-Order"
                                              classProp={
                                                "mallCategory-info-list_item__goto_backOrder"
                                              }
                                              href={`/parts/mallview/${datum.it_id}`}
                                              backgroundColor="#fff"
                                              color="#E53E3E"
                                            />
                                          ) : datum.it_soldout === 2 ? (
                                            <Link
                                              className={`flex-center`}
                                              style={{ margin: "0 5px" }}
                                            >
                                              <Box
                                                className="category_english_quote_btn"
                                                onClick={() =>
                                                  combineBotAsked(datum)
                                                }
                                              >
                                                Send RFQ
                                              </Box>
                                            </Link>
                                          ) : (
                                            <Route
                                              text="Proceed to Purchase"
                                              classProp={
                                                "mallCategory-info-list_item__goto"
                                              }
                                              href={`/en/parts/mallview/${datum.it_id}`}
                                            />
                                          )}
                                        </Box>
                                      </Box>
                                    ))
                                  : ""}
                              </Box>
                            </Box>
                          </>
                        ) : (
                          ""
                        )}
                      </>
                      <></>
                    </Box>
                    <Pagination
                      activePage={page}
                      itemsCountPerPage={perPage}
                      totalItemsCount={totalCount}
                      pageRangeDisplayed={5}
                      prevPageText={"‹"}
                      nextPageText={"›"}
                      onChange={handlePageChange}
                    />
                  </Box>
                ) : totalCount === 0 ? (
                  <Box className="marketPlace_box">
                    <Box className="marketPlace_empty">
                      <Image
                        className="noneSearch-img"
                        src="/images/warning 1.png"
                      />
                      <span
                        style={{
                          fontSize: "30px",
                          fontWeight: "bold",
                        }}
                      >
                        No results found.
                      </span>

                      <a
                        href="#"
                        onClick={() => gotoLogin(search)}
                        className="empty_page"
                      >
                        Go to Create RFQ
                      </a>
                    </Box>
                  </Box>
                ) : (
                  ""
                )}
              </Box>
            </>

            {/* ============ 검색결과 데이터가 없을때  ============*/}
            <Box className={noneSearchShow ? "search" : "search-hidden"}>
              <Center>
                <Box className="noneSearch">
                  <Image
                    className="noneSearch-img"
                    src="/images/warning 1.png"
                  />
                  <Text className="noneSearch-result">No results found.</Text>
                </Box>
              </Center>
            </Box>
          </Box>
        </div>
        <NavEnglish />
        <Footer />
      </ThemeProvider>
    </>
  );
}
