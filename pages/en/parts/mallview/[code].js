import BaseLayout from "../../../../components/en/index_layout";
import Head from "next/head";
import {
  Alert,
  AlertIcon,
  TableCaption,
  Thead,
  Box,
  Text,
  Link,
  LinkOverlay,
  UnorderedList,
  Table,
  Tbody,
  Tr,
  Td,
  Th,
  Tab,
  TabPanel,
  Tabs,
  TabList,
  TabPanels,
  ListItem,
  Tfoot,
  Button,
  Image,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Flex,
  VStack,
  Heading,
  LinkBox,
  Stack,
  Badge,
  Center,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
} from "@chakra-ui/react";
import { check_vat, remove_comma } from "../../../../provider/common";
import { EmptyCart } from "../../../../provider/cart";
import {
  GetCookie,
  GetWetherShoppingMall,
  lifecycle,
} from "../../../../provider/common";
import { isMemberCheck, isLoginCheck } from "../../../../provider/auth";
import React, { useState, useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRecoilState } from "recoil";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore, {
  Autoplay,
  Pagination,
  Navigation,
  EffectFade,
} from "swiper";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import "swiper/css/effect-fade";
SwiperCore.use([Autoplay, Pagination, Navigation, EffectFade]);

import {
  faBroadcastTower,
  faSearchPlus,
  faHeart as faHeart,
} from "@fortawesome/free-solid-svg-icons";
import { NextSeo } from "next-seo";
import { useRouter } from "next/router";
import sorter from "sort-nested-json";

// 전역변수
const axios = require("axios").default;

function PartView({ data }) {
  const router = useRouter();
  const [item_data, setItem_data] = useState(data);
  const [item_code, setItem_code] = useState(data.code);
  const [item_info, setItem_info] = useState(data.info);
  const [it_id, setIt_id] = useState(data.info.it_id);
  const [it_name, setIt_name] = useState(data.info.it_name);
  const [sku, setSku] = useState(data.info.it_8);
  const [it_maker, setIt_maker] = useState(data.source);
  const [it_basic, setIt_basic] = useState(data.info.it_basic);
  const [origin_pn, setOrigin_pn] = useState(data.sku);
  const [packaging, setPackaging] = useState(data.info.packaging);
  const [max_qty, setMax_qty] = useState(data.info.qty);
  const [min_qty, setMin_qty] = useState(data.info.moq);
  const [multiple, setMultiple] = useState(1);
  const [total_qty, setTotal_qty] = useState(data.info.moq);
  const [prices, setPrices] = useState(data.prices);

  const [unit_price, setUnit_price] = useState(data.info.it_price);

  const [is_stock, setIs_stock] = useState(data.info.is_stock);
  const [url, setUrl] = useState(data.info.is_stock);
  const [manufacturer_str, setManufacturer_str] = useState(
    data.manufacturer_str
  );
  const [manufacturer, setManufacturer] = useState(data.manufacturer);
  const [big_category, setBig_category] = useState("");
  const [mid_category, setMid_category] = useState("");
  const [small_category, setSmall_category] = useState("");
  const [logistic_weather, setLogistic_weather] = useState({
    it_maker: "onechip",
    period_end: "2022-02-10 (목)",
    period_start: "2022-02-03 (목)",
    weather_str: "선적날씨 - 맑음(정상출고)",
    weather_txt: "sun",
  });
  const [value, setValue] = useState(0);
  const [total_price, setTotal_price] = useState(0);
  const [total_price_vat, setTotal_price_vat] = useState(0);
  const [userType, setUserType] = useState(data.user_type);
  const [info, setInfo] = useState(data.info);
  const [code, setCode] = useState(data.code);
  const [isWish, setIsWish] = useState(false);
  const [lifeCycle] = useState(data.info.it_4_subj);

  const [changeImg, setChangeImg] = useState("img1");
  const [number, setNumber] = useState("");
  const [ca_id, setCaId] = useState(data.info.ca_id);

  // pre-order(preorder / 프리오더) 버튼 변경
  const back_order = data.info.it_soldout;

  useEffect(() => {
    // 재고공유인 경우는 바로 메인으로 돌아가게 추가
    if (back_order === 2) {
      return (window.location.href = `/`);
    }

    setUrl(window.location.href);
    setCode(data.code);
    // 가격 데이터가 있을때만 반영 하도록 변경
    if (data.prices.length > 0) {
      const priceLastIdx = data.prices.length - 1;
      if (data.info.unit_no === null) {
        setMultiple(1);
      } else {
        setMultiple(data.info.unit_no);
      }
      // 기본 단가 반영 (회원가와 비회원가 상관없음)
      setUnit_price(remove_comma(data.prices[priceLastIdx].Price));
    } else {
      setMultiple(1);
      setUnit_price(0);
    }

    if (data.info.unit_no === null) {
      setMultiple(1);
    } else {
      setMultiple(data.info.unit_no);
    }
    // setUnit_price(55550);

    //setUnit_price(remove_comma(data.prices[priceLastIdx].Price));

    //전체 금액 구하기
    // category 담기
    // 카테고리 값이 없을 수도 있음
    if (data.category[2]) {
      setBig_category(data.category[2].name);
    }
    if (data.category[1]) {
      setMid_category(data.category[1].name);
    }
    if (data.category[0]) {
      setSmall_category(data.category[0].name);
    }

    setIsWish(data.wishlist_flag);
    getWether();
  }, []);

  // 결제
  // 장바구니 추가
  async function AddCart(
    it_id,
    total_qty,
    unit_price,
    it_maker,
    origin_pn,
    packaging,
    is_stock,
    back_order
  ) {
    // 로그인 체크
    if ((await isLoginCheck()) === false) {
      router.push("/en//auth/login?before=/en/parts/mallview/" + it_id);
      return;
    }

    //장바구니 쿠키값이 있는지 체크하기
    const data = {
      it_id: Number(it_id),
      quantity: Number(total_qty),
      cart_type: 0,
      it_maker: it_maker,
      origin_pn: origin_pn,
      packaging: packaging ?? "",
      is_stock: is_stock,
      unit_price: Number(unit_price),
      is_mall: "Y",
      it_soldout: back_order,
    };

    if (back_order === 1) {
      let result = window.confirm(
        "This product is currently out of stock, \nand it may take some time for production and import after ordering."
      );
      if (result) {
        goOrder(data);
      }
      return;
    }

    // 구매수량과 구매단위 일치 불일치 공식
    // 구매수량과 구매단위이 불일치할 때
    if (data.quantity % multiple != 0) {
      // 구매수량을 구매단위로 나눴을 때 나머지가 있는 상태일 때
      alert("The quantity exceeds the purchase unit.");
      // 구매수량과 구매단위가 일치할 때
    } else if (data.quantity % multiple === 0) {
      goOrder(data);
      return;
    }
  }

  const goOrder = async (data) => {
    const token = await GetCookie("token");

    // 구매수량을 구매단위로 나눴을 때 나머지가 없는 상태일 때
    const res = await axios.post(
      process.env.PANDA_API_URL + "/api/cart",
      data,
      {
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ` + token,
        },
      }
    );
    // 장바구니에 저장
    if (res.data.status === 201) {
      var result = window.confirm(
        "The item has been added to your cart. Would you like to go to your cart?"
      );
      // 장바구니에 이동
      if (result) {
        window.location.href = "/cart/view";
      }
      // 최대 구매수량을 초과했을 때 발생
    } else {
      alert(
        "An error occurred while saving to the cart. \nReason : " + res.data.msg
      );
    }
  };

  // 찜 추가
  const _addWish = async (no) => {
    const num = Number(no);
    // 로그인 유무 확인
    if ((await isLoginCheck()) == 1) {
      // 찜 여부 확인
      setIsWish(true);
      await axios.post(
        process.env.PANDA_API_URL + "/api/wishlist",
        {
          stocks_no: num,
        },
        {
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ` + (await GetCookie("token")),
          },
        }
      );
    } else {
      alert("This feature requires login.");
      await isMemberCheck();
    }
  };

  // 찜 제거
  const _removeWish = async (no) => {
    setIsWish(false);
    const URL = process.env.PANDA_API_URL + `/api/wishlist/${no}`;
    const res = await axios.delete(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ` + (await GetCookie("token")),
      },
    });
  };

  const set_total_price = async (qty) => {
    //수량별 단가 계산
    // let unit_price = 0;
    let total_price = 0;
    let i = 0;
    if (prices.length > 0) {
      //우선 수량 낮은 순으로 정렬
      const ordered = sorter.sort(prices).asc("Quantity");
      ordered.forEach((element) => {
        if (qty >= element.Quantity) {
          // 회원가 비회원가 관계 없이 회원가로 통일
          unit_price = remove_comma(element.Price);
        }
      });
    } else {
      setUnit_price(0);
    }
    total_price = unit_price * qty;

    setTotal_price(total_price);
    setTotal_price_vat(total_price + check_vat(total_price));
    setTotal_qty(qty);
  };

  const handleChange = (value) => {
    set_total_price(value);
  };

  const getWether = async () => {
    setLogistic_weather(await GetWetherShoppingMall(it_maker, ca_id));
  };

  // 패키지(data.info.packaging)이 null 혹은 공백값일 때 N/A 넣기
  const isNullPacakageCheck = (value) => {
    const blank_pattern = /^\s+|\s+$/g;
    // 패키지 값이 null일 때
    if (value == null) {
      return "N/A";
    }
    // 패키지 값이 공백일 때
    if (value.replace(blank_pattern, "") == "") {
      return "N/A";
    }
    // 패키지 값이 그 외일 때
    return value;
  };

  const changeImgNow = async (e) => {
    setChangeImg(e.target.value);
  };

  return (
    <>
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              image: [
                item_info.it_img1.length === 0
                  ? process.env.PANDA_LIVE_URL + "/images/no_img.png"
                  : item_info.it_img1,
              ],
              "@context": "http://schema.org",
              "@type": "Product",
              description: `${manufacturer_str} 대리점 판매점 구매대행, 전자부품 설명:${item_info.it_basic}`,
              name: `[${manufacturer}]${it_name}`,
              manufacturer: manufacturer,
              sku: code,
              mpn: it_name,
              brand: manufacturer,
              review: {
                "@type": "Review",
                reviewRating: {
                  "@type": "Rating",
                  ratingValue: 4,
                  bestRating: 5,
                },
                author: {
                  "@type": "Person",
                  name: "Panadaparts",
                },
              },
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: 4.4,
                reviewCount: 89,
              },

              offers: {
                "@type": "Offer",
                availability: "http://schema.org/InStock",
                price: `${Math.trunc(
                  10000
                  // prices[prices.length - 1].price_before /
                  //   prices[prices.length - 1].Quantity
                )}`,
                priceValidUntil: "2030-12-31",
                priceCurrency: "KRW",
                url: process.env.PANDA_LIVE_URL + "/en/parts/mallview/" + code,
                inventoryLevel: item_info.qty,
                seller: {
                  "@type": "Organization",
                  name: "파츠고(판다파츠)",
                },
                hasMerchantReturnPolicy: {
                  "@type": "MerchantReturnPolicy",
                  applicableCountry: "KR",
                  returnPolicyCategory:
                    "https://schema.org/MerchantReturnFiniteReturnWindow",
                  merchantReturnDays: 14,
                  returnFees: "https://schema.org/FreeReturn",
                  returnMethod: "https://schema.org/ReturnByMail",
                },
                shippingDetails: {
                  "@type": "OfferShippingDetails",
                  shippingRate: {
                    "@type": "MonetaryAmount",
                    value: 3000,
                    currency: "KRW",
                  },
                  shippingDestination: {
                    "@type": "DefinedRegion",
                    addressCountry: "KR",
                  },
                  shippingService: "로젠택배",
                  deliveryTime: {
                    "@type": "ShippingDeliveryTime",
                    handlingTime: {
                      "@type": "QuantitativeValue",
                      minValue: 0,
                      maxValue: 1,
                      unitCode: "DAY",
                    },
                    transitTime: {
                      "@type": "QuantitativeValue",
                      minValue: 1,
                      maxValue: 3,
                      unitCode: "DAY",
                    },
                  },
                },
              },
            }),
          }}
        />
      </Head>

      <NextSeo
        title={it_name + ""}
        description={
          manufacturer_str !== ""
            ? it_name + manufacturer_str + " - " + it_basic
            : it_name + manufacturer + " - " + it_basic
        }
        canonical={process.env.PANDA_LIVE_URL + "/en/parts/mallview/" + code}
        openGraph={{
          url: process.env.PANDA_LIVE_URL + "/en/parts/mallview/" + code,
          title: it_name + " " + manufacturer,
          description: it_basic,
        }}
      />

      <BaseLayout>
        <Box className="base_container mall_view">
          <Breadcrumb
            fontWeight="medium"
            fontSize="sm"
            mt="1"
            paddingBottom="4"
            className="part_view_bc"
          >
            <BreadcrumbItem isCurrentPage color="#E53E3E" fontWeight="bold">
              <BreadcrumbLink href="#">{it_name}</BreadcrumbLink>
            </BreadcrumbItem>
          </Breadcrumb>

          <Flex
            className="mallview_info"
            templateRows="repeat(2, 1fr)"
            templateColumns="repeat(5, 1fr)"
            gap={4}
          >
            <VStack className="mallview_info_img">
              <Box
                className="mallview_pd_img"
                p={4}
                color="white"
                border="1px"
                borderColor="gray.200"
              >
                {changeImg === "img1" ? (
                  <Image
                    bg=""
                    w="100%"
                    h="auto"
                    p={4}
                    color="white"
                    borderColor="gray.200"
                    alt="parts_img"
                    src={
                      item_info.it_img1 !== null &&
                      item_info.it_img1.indexOf("https") !== -1
                        ? item_info.it_img1
                        : "/images/en/no_img.png"
                    }
                  />
                ) : changeImg === "img2" ? (
                  <Image
                    bg=""
                    w="100%"
                    h="auto"
                    p={4}
                    color="white"
                    borderColor="gray.200"
                    alt="parts_img"
                    src={
                      item_info.it_img2 !== null &&
                      item_info.it_img2.indexOf("https") !== -1
                        ? item_info.it_img2
                        : "/images/en/no_img.png"
                    }
                  />
                ) : changeImg === "img3" ? (
                  <Image
                    bg=""
                    w="100%"
                    h="auto"
                    p={4}
                    color="white"
                    borderColor="gray.200"
                    alt="parts_img"
                    src={
                      item_info.it_img3 !== null &&
                      item_info.it_img3.indexOf("https") !== -1
                        ? item_info.it_img3
                        : "/images/en/no_img.png"
                    }
                  />
                ) : changeImg === "img4" ? (
                  <Image
                    bg=""
                    w="100%"
                    h="auto"
                    p={4}
                    color="white"
                    borderColor="gray.200"
                    alt="parts_img"
                    src={
                      item_info.it_img4 !== null &&
                      item_info.it_img4.indexOf("https") !== -1
                        ? item_info.it_img4
                        : "/images/en/no_img.png"
                    }
                  />
                ) : changeImg === "img5" ? (
                  <Image
                    bg=""
                    w="100%"
                    h="auto"
                    p={4}
                    color="white"
                    borderColor="gray.200"
                    alt="parts_img"
                    src={
                      item_info.it_img5 !== null &&
                      item_info.it_img5.indexOf("https") !== -1
                        ? item_info.it_img5
                        : "/images/en/no_img.png"
                    }
                  />
                ) : (
                  ""
                )}
              </Box>

              {data.info.it_img1 != null &&
              data.info.it_img2 === null &&
              data.info.it_img3 === null &&
              data.info.it_img4 === null &&
              data.info.it_img5 === null ? (
                ""
              ) : (
                <Box className="category_view_list">
                  <Swiper spaceBetween={10} slidesPerView={3} navigation={true}>
                    {data.info.it_img1 != null ? (
                      <SwiperSlide>
                        <button
                          value="img1"
                          style={{
                            backgroundImage: `url("${data.info.it_img1}")`,
                          }}
                          onClick={changeImgNow}
                        ></button>
                      </SwiperSlide>
                    ) : (
                      ""
                    )}
                    {data.info.it_img2 != null ? (
                      <SwiperSlide>
                        <button
                          value="img2"
                          style={{
                            backgroundImage: `url("${data.info.it_img2}")`,
                          }}
                          onClick={changeImgNow}
                        ></button>
                      </SwiperSlide>
                    ) : (
                      ""
                    )}
                    {data.info.it_img3 != null ? (
                      <SwiperSlide>
                        <button
                          value="img3"
                          style={{
                            backgroundImage: `url("${data.info.it_img3}")`,
                          }}
                          onClick={changeImgNow}
                        ></button>
                      </SwiperSlide>
                    ) : (
                      ""
                    )}
                    {data.info.it_img4 != null ? (
                      <SwiperSlide>
                        <button
                          value="img4"
                          style={{
                            backgroundImage: `url("${data.info.it_img4}")`,
                          }}
                          onClick={changeImgNow}
                        ></button>
                      </SwiperSlide>
                    ) : (
                      ""
                    )}
                    {data.info.it_img5 != null ? (
                      <SwiperSlide>
                        <button
                          value="img5"
                          style={{
                            backgroundImage: `url("${data.info.it_img5}")`,
                          }}
                          onClick={changeImgNow}
                        ></button>
                      </SwiperSlide>
                    ) : (
                      ""
                    )}
                  </Swiper>
                </Box>
              )}

              <Box className="mallview_sheet">
                <Text fontSize="sm" letterSpacing={-1}>
                  Image is for reference only.
                  <br></br>
                  {item_data.info.datasheet === null ||
                  item_data.info.datasheet === "null" ||
                  item_data.info.datasheet === "" ||
                  item_data.info.datasheet === undefined ||
                  item_data.info.datasheet === "undefined" ? (
                    <Button
                      className="item-non-dataSheet"
                      variant="outline"
                      w="100%"
                      h="40px"
                      mt={5}
                      mb={2}
                      size={12}
                      borderRadius={3}
                    >
                      Datasheet
                    </Button>
                  ) : (
                    <Link href={item_data.info.datasheet} target="_blank">
                      <Button
                        colorScheme="red"
                        variant="outline"
                        w="100%"
                        h="40px"
                        mt={5}
                        mb={2}
                        size={12}
                        borderRadius={3}
                      >
                        Datasheet
                      </Button>
                    </Link>
                  )}
                  Exact specifications should be obtained from the product
                  datasheet.{" "}
                </Text>
              </Box>
            </VStack>
            <Box flex="30px" bg="">
              <Text></Text>
            </Box>
            <Box className="mallview_info_box">
              <Heading as="h1" size="lg">
                {it_name}
              </Heading>
              <Text fontSize="md" color="#555" mt="2">
                {it_basic
                  ? it_basic.length > 65
                    ? `${it_basic.slice(0, 65)}...`
                    : it_basic
                  : it_basic}
              </Text>
              <LinkBox as="article" p="1">
                <Box className="mallview_info_content" mt={2} lineHeight={10}>
                  <ul>
                    <li className="mallview_info_content-manu">
                      <span>Manufacturer</span>
                      <h2>
                        {manufacturer_str !== ""
                          ? manufacturer_str.length > 37
                            ? `${manufacturer_str.slice(0, 37)}...`
                            : manufacturer_str
                          : manufacturer.length > 37
                          ? `${manufacturer.slice(0, 37)}...`
                          : manufacturer}
                      </h2>
                    </li>
                    <li>
                      <span>Brand</span>
                      <span>{it_maker.toUpperCase()}</span>
                      <li className="mallview_info_content-mpn">
                        <span>MPN</span>
                        <span>{it_name}</span>
                      </li>
                      <li>
                        <span>SKU</span>
                        <span>{sku}</span>
                      </li>
                      <li>
                        <span>PACKAGING</span>
                        <span> {isNullPacakageCheck(packaging)}</span>
                      </li>
                      <li>
                        <span>Lifecycle</span>
                        <span>{lifecycle(lifeCycle)}</span>
                      </li>
                      <li>
                        {back_order === 1 ? (
                          <span>MPQ</span>
                        ) : (
                          <span>Stock</span>
                        )}

                        <span>{max_qty.toLocaleString()} </span>
                      </li>
                      <li>
                        <span>MOQ</span>
                        <span>{min_qty.toLocaleString()} </span>
                      </li>
                      <li>
                        <span>Multiple</span>
                        {multiple > 0 ? (
                          <span>{multiple.toLocaleString()} </span>
                        ) : (
                          ""
                        )}{" "}
                      </li>
                      <li>
                        <span>Quantity</span>
                        <span>
                          {" "}
                          {min_qty > 0 ? (
                            <NumberInput
                              width="120px"
                              defaultValue={min_qty}
                              min={min_qty}
                              max={max_qty}
                              step={multiple}
                              onChange={handleChange}
                            >
                              <NumberInputField />
                              <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                              </NumberInputStepper>
                            </NumberInput>
                          ) : (
                            ""
                          )}
                        </span>
                      </li>
                      <li>
                        <span>Price</span>
                        {total_price === 0 ? (
                          <span>{(min_qty * unit_price).toLocaleString()}</span>
                        ) : (
                          <span>{total_price.toLocaleString()}</span>
                        )}
                      </li>
                      <li>
                        <span
                          style={{
                            color: "#b2b2b2",
                            fontSize: "12px",
                          }}
                        >
                          Price(including VAT)
                        </span>
                        {total_price_vat === 0 ? (
                          <span color="#b2b2b2" fontSize="12px">
                            {(
                              min_qty * unit_price +
                              check_vat(min_qty * unit_price)
                            ).toLocaleString()}
                          </span>
                        ) : (
                          <span color="#b2b2b2" fontSize="12px">
                            {total_price_vat.toLocaleString()}
                          </span>
                        )}
                      </li>
                    </li>
                  </ul>
                </Box>
                <Stack display="block" mt={10}>
                  <Link href={"/board/view?type=notice&no=67"}>
                    <Badge
                      variant="outline"
                      colorScheme="red"
                      fontSize={11}
                      padding={2}
                      letterSpacing={-1}
                    >
                      Additional 3% Discount on First Purchase (Coupon Applied)
                    </Badge>
                  </Link>
                  <Link
                    href={"/board/view?type=notice&no=67"}
                    w="100%"
                    display="block"
                  >
                    <Badge
                      variant="outline"
                      colorScheme="gray"
                      fontSize={11}
                      padding={2}
                      letterSpacing={-1}
                      w="100%"
                      textAlign="center"
                    >
                      Additional 1% Points Accumulation
                    </Badge>
                  </Link>
                </Stack>
                {back_order === 1 ? (
                  <Stack direction="row" spacing={2} align="center" mt="5">
                    <Button
                      size="lg"
                      width="900px"
                      padding="8"
                      marginTop={5}
                      fontSize="14"
                      className="mallview_add_cart_back_order_btn"
                      onClick={() =>
                        AddCart(
                          it_id,
                          total_qty,
                          unit_price,
                          it_maker,
                          origin_pn,
                          packaging,
                          is_stock,
                          back_order
                        )
                      }
                    >
                      Back-Order
                    </Button>
                  </Stack>
                ) : (
                  <Stack direction="row" spacing={2} align="center" mt="5">
                    {max_qty > 0 ? (
                      <Button
                        colorScheme="red"
                        size="lg"
                        padding="8"
                        marginTop={5}
                        fontSize="14"
                        borderRadius={3}
                        className="mallview_add_cart_btn"
                        onClick={() =>
                          AddCart(
                            it_id,
                            total_qty,
                            unit_price,
                            it_maker,
                            origin_pn,
                            packaging,
                            is_stock
                          )
                        }
                      >
                        Cart
                      </Button>
                    ) : (
                      <Button
                        bg="#bbbfc7"
                        color="#FFFFFF"
                        size="lg"
                        padding="8"
                        marginTop={5}
                        fontSize="14"
                        borderRadius={3}
                        onClick={() => EmptyCart()}
                        className="mallview_add_cart_btn"
                      >
                        Cart
                      </Button>
                    )}
                  </Stack>
                )}
              </LinkBox>
            </Box>
            <Box flex="30px" bg="">
              <Text></Text>
            </Box>

            <Box
              className="mallview_info_qty"
              p={4}
              color="#555"
              border="1px"
              borderColor="#E1E1E1"
            >
              <Alert status="error">
                <AlertIcon />
                <Heading as="h4" size="md">
                  {back_order === 1 ? (
                    <Text>Stock 0</Text>
                  ) : (
                    <Text>Stock {max_qty.toLocaleString()}</Text>
                  )}

                  <Text fontSize="sm" color="#555" fontWeight={500} mt="1">
                    MOQ: {multiple.toLocaleString()}
                  </Text>
                </Heading>
              </Alert>

              <Table variant="simple" size="sm" mt={5} className="price_table">
                <TableCaption></TableCaption>
                <Thead>
                  <Tr>
                    <Th>Quantity</Th>
                    <Th></Th>
                    <Th isNumeric>Unit Price</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {prices.length > 0
                    ? prices.map((el) => (
                        <Tr>
                          <Td>{el.Quantity}+</Td>
                          <Td textAlign="right">
                            <Text as="s" border={"none"}>
                              {el.price_before.toLocaleString()}
                            </Text>
                          </Td>
                          <Td textAlign="right">
                            <>{el.Price.toLocaleString()}</>
                          </Td>
                        </Tr>
                      ))
                    : ""}
                </Tbody>
                <Tfoot></Tfoot>
              </Table>
              <LinkBox
                as="article"
                maxW="sm"
                p="4"
                borderWidth="1px"
                rounded="md"
                border="1px"
                borderColor="#E1E1E1"
              >
                <Heading size="md">
                  <FontAwesomeIcon
                    icon={faBroadcastTower}
                    fontSize="5px!important"
                    size="md"
                  />{" "}
                  PandaBot AI Caster
                </Heading>
                <Text fontSize="10px">
                  Estimated schedule based on recent shipment status
                </Text>
                {back_order === 1 ? (
                  <Heading size="md" my="2" align="center">
                    Items will be shipped <br />
                    as soon as stock is received.{" "}
                  </Heading>
                ) : (
                  <>
                    <Heading size="md" my="2">
                      <Text mb="4" color="red.400">
                        Scheduled for shipment within
                      </Text>
                      <LinkOverlay href="#">
                        {logistic_weather.period_start} ~ <br></br>
                        {logistic_weather.period_end}
                      </LinkOverlay>
                    </Heading>
                  </>
                )}

                <UnorderedList fontSize={12}>
                  <ListItem>
                    {`${logistic_weather.weather_str}`}
                    <Image
                      display="inline"
                      src={`/images/weather/${logistic_weather.weather_txt}.png`}
                      width="18px"
                    />
                  </ListItem>
                  <ListItem>
                    Logen Courier Free Shipping (for orders over 50,000 KRW)
                    <br /> For other orders, the shipping fee is 3,000 KRW.
                  </ListItem>
                  {is_stock !== "KR" ? (
                    <ListItem>Overseas Stock ({is_stock})</ListItem>
                  ) : (
                    <ListItem>Domestic Stock</ListItem>
                  )}
                  <ListItem>PandaParts Product Number: {item_code}</ListItem>
                </UnorderedList>
              </LinkBox>
            </Box>
          </Flex>

          <Box
            bg=""
            w="100%"
            p={0}
            color="#555"
            mt="20"
            className="mallview_info_list_btn"
          >
            <Tabs colorScheme="red">
              <TabList>
                <Tab fontWeight="bold">Detailed Information</Tab>
                <Tab>Customer Reviews(0)</Tab>
                <Tab>Related Products(0)</Tab>
                <Tab>Alternative Products(0)</Tab>
                <Tab>Shipping/Exchange/Refund</Tab>
              </TabList>
              <TabPanels>
                <TabPanel>
                  <div className="shipping tab-content">
                    <div className="tab-data">
                      <div>
                        <span className="tab-content-info">
                          {data.info.it_explan}
                        </span>
                      </div>
                    </div>
                  </div>
                </TabPanel>
                <TabPanel>
                  <p></p>
                </TabPanel>
                <TabPanel>
                  <p></p>
                </TabPanel>
                <TabPanel>
                  <p></p>
                </TabPanel>
                <TabPanel>
                  <div className="shipping tab-content">
                    <div className="tab-data">
                      <h3>Shipping Information</h3>
                      <table data-number-column="false">
                        <colgroup>
                          <col width="200px" />
                          <col width="*" />
                        </colgroup>
                        <tbody>
                          <tr>
                            <th rowSpan="1" colSpan="1">
                              <p>Shipping Cost</p>
                            </th>
                            <td rowSpan="1" colSpan="1">
                              <ul className="ak-ul">
                                <li>
                                  <p>
                                    For Jeju Island and other island regions,
                                    additional air and shipping charges may
                                    apply.
                                  </p>
                                </li>
                                <li>
                                  <p>
                                    Please note that extra shipping fees may
                                    also be incurred depending on the weight and
                                    size of the product.
                                  </p>
                                </li>
                              </ul>
                            </td>
                          </tr>
                          <tr>
                            <th rowSpan="1" colSpan="1">
                              <p>Shipping Period</p>
                            </th>
                            <td rowSpan="1" colSpan="1">
                              <ul className="ak-ul">
                                <li>
                                  <p>
                                    For same-day overseas orders, two batches
                                    are placed at 3 PM and 5 PM by the
                                    distributor.
                                  </p>
                                </li>
                                <li>
                                  <p>
                                    On average, domestic stock ships within 2-3
                                    days after payment, while overseas stock
                                    ships within 3-15 days after payment
                                    confirmation
                                    <br />
                                    (For remote and island areas, delivery may
                                    take an additional 1-2 days.)
                                  </p>
                                </li>
                                <li>
                                  <p>
                                    <a href="/benefit/delay" target="_blank">
                                      If the shipping delay exceeds the expected
                                      shipping date, we will provide
                                      compensation for the delay.
                                    </a>{" "}
                                  </p>
                                </li>
                                <li>
                                  <p>
                                    Please note that payments made after 5 PM on
                                    Friday will be processed on Monday.
                                  </p>
                                </li>
                                <li>
                                  <p>
                                    Orders placed on holidays (Saturday, Sunday,
                                    and public holidays) will be prepared on the
                                    next business day.
                                  </p>
                                </li>
                                <li>
                                  <p>
                                    PandaParts acts as an agent or distributor
                                    for global suppliers, offering convenient
                                    purchasing services for these products.
                                  </p>
                                </li>
                              </ul>
                            </td>
                          </tr>
                          <tr>
                            <th rowSpan="1" colSpan="1">
                              <p>Delivery Methods</p>
                            </th>
                            <td rowSpan="1" colSpan="1">
                              <ul className="ak-ul">
                                <li>
                                  <p>
                                    Courier Service - Logen Courier (1588-9988)
                                    <br />
                                    (Delivery can be expected within 1-2 days
                                    after dispatch, though delays may occur
                                    depending on the courier's circumstances.)
                                  </p>
                                </li>
                                <li>
                                  <p>
                                    Quick Service - Quick service is available
                                    at the buyer's expense (cash on delivery).
                                  </p>
                                </li>
                                <li>
                                  <p>
                                    Quick service is available only in certain
                                    areas of Seoul and Gyeonggi Province.
                                  </p>
                                </li>
                                <li>
                                  <p>
                                    Other forms of freight delivery are not
                                    supported.
                                  </p>
                                </li>
                              </ul>
                            </td>
                          </tr>
                          <tr>
                            <th rowSpan="1" colSpan="1">
                              <p>Customs</p>
                            </th>
                            <td rowSpan="1" colSpan="1">
                              <ul className="ak-ul">
                                <li>
                                  <p>
                                    For overseas stock items, we handle all
                                    import and customs clearance processes on
                                    your behalf when you place an order.
                                  </p>
                                </li>
                                <li>
                                  <p>
                                    You can order quickly and conveniently
                                    without the hassle of customs clearance
                                    checks.
                                    <br />
                                    However, in the case of certain items, there
                                    may be a request for customs duty payment
                                    before shipment if applicable.
                                  </p>
                                </li>
                              </ul>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                      <h3>Exchange/Refund Policy</h3>
                      <table>
                        <colgroup>
                          <col width="200px" />
                          <col width="*" />
                        </colgroup>
                        <tbody>
                          <tr>
                            <th rowSpan="1" colSpan="1">
                              <p>20-Day Exchange/Refund Policy</p>
                            </th>
                            <td rowSpan="1" colSpan="1">
                              <ul className="ak-ul">
                                <li>
                                  <p>
                                    Exchanges are possible within 20 days of
                                    receiving the product if the following
                                    issues occur:
                                  </p>
                                  <ul className="ak-ul">
                                    <li>
                                      <p>
                                        The delivered product has defects or
                                        functional problems.
                                      </p>
                                    </li>
                                    <li>
                                      <p>
                                        For overseas stock items, refunds or
                                        cancellations are not allowed for
                                        non-defective products (e.g., change of
                                        mind, order mistakes) according to the
                                        supplier's policy.
                                      </p>
                                    </li>
                                    <li>
                                      <p>
                                        Products ordered with specific
                                        specifications, as well as cut or
                                        reel-manufactured items, are not
                                        eligible for exchange or return.
                                      </p>
                                    </li>
                                    <li>
                                      <p>
                                        Refunds may not be available for
                                        components sensitive to ESD
                                        (Electrostatic Discharge).
                                      </p>
                                    </li>
                                    <li>
                                      <p>
                                        However, depending on the product,
                                        return shipping costs may include
                                        overseas shipping fees (40,000 KRW).
                                      </p>
                                    </li>
                                    <li>
                                      <p>
                                        For items purchased through a separate
                                        quotation, cancellations and returns may
                                        not be allowed.
                                      </p>
                                    </li>
                                    <li>
                                      <p>
                                        Mil-Spec products cannot be canceled or
                                        returned.
                                      </p>
                                    </li>
                                    <li>
                                      <p>
                                        Parts designated as 'non-cancellable /
                                        non-returnable' in advance are not
                                        eligible for return or refund.
                                      </p>
                                    </li>
                                    <li>
                                      <p>
                                        Returns guaranteed by the manufacturer
                                        depend on the manufacturer’s
                                        return/exchange policy.
                                      </p>
                                    </li>
                                    <li>
                                      <p>
                                        For technical inquiries regarding parts,
                                        please contact the respective
                                        manufacturer.
                                      </p>
                                    </li>
                                    <li>
                                      <p>
                                        Parts designated as Chip Outpost
                                        products cannot be returned.
                                      </p>
                                    </li>
                                    <li>
                                      <p>
                                        Force Majeure: We are not liable for
                                        delays in delivery or failure to meet
                                        obligations due to reasons beyond
                                        reasonable control, including but not
                                        limited to product allocation, raw
                                        material shortages, labor disputes,
                                        transportation delays, unforeseen
                                        circumstances, natural disasters, acts
                                        or omissions of third parties, acts or
                                        omissions of administrative or military
                                        authorities, government priorities,
                                        fire, strikes, floods, severe weather,
                                        computer failures, terrorism, epidemics,
                                        quarantine restrictions, riots, or war.
                                      </p>
                                    </li>
                                  </ul>
                                </li>
                              </ul>
                            </td>
                          </tr>
                          <tr>
                            <th rowSpan="1" colSpan="1">
                              <p>Other Information</p>
                            </th>
                            <td rowSpan="1" colSpan="1">
                              <ul className="ak-ul">
                                <li>
                                  <p>
                                    For exchanges, you must return the product
                                    through Logen Courier.
                                  </p>
                                </li>
                                <li>
                                  <p>
                                    If you request an exchange/return using a
                                    different courier or by cash on delivery,
                                    the package will be returned without notice.
                                  </p>
                                </li>
                                <li>
                                  <p>
                                    All products are subject to price changes
                                    and stock depletion depending on supplier
                                    circumstances.
                                  </p>
                                  <ul className="ak-ul">
                                    <li>
                                      <p>
                                        Due to sudden exchange rate
                                        fluctuations, additional charges may be
                                        requested. We ask for your
                                        understanding.
                                      </p>
                                    </li>
                                  </ul>
                                </li>
                                <li>
                                  <p>
                                    For inquiries regarding product usage,
                                    please contact the manufacturer directly.
                                  </p>{" "}
                                </li>
                                <li>
                                  <p>
                                    PandaParts offers a service to facilitate
                                    easy and fast purchases on behalf of the
                                    distributor/agent/manufacturer of the
                                    product.
                                  </p>{" "}
                                </li>
                              </ul>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </TabPanel>
              </TabPanels>
            </Tabs>
          </Box>
          <Center className="mallview_ad">
            <Link href="/board/board_view?no=80&type=notice">
              <img
                src="/images/en/air_express_pc.png"
                alt="항공특송 배너"
                width="1000px"
              ></img>
            </Link>
          </Center>
        </Box>
      </BaseLayout>
    </>
  );
}

// This function gets called at build time
export async function getServerSideProps(context) {
  const { req, params, res } = context;
  const { cookies } = req;
  const code = params.code;
  const getdata = await axios.get(
    process.env.PANDA_API_URL + "/api/mallshop/detail/" + code,
    {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ` + cookies.token,
      },
    }
  );
  let data = [];

  if (getdata.data.status == 200) {
    data = getdata.data.data;
    data.code = code;
  } else {
    res.setHeader("location", "/");
    res.statusCode = 302;
    res.end();
  }

  // By returning { props: { posts } }, the Blog component
  // will receive `posts` as a prop at build time
  return {
    props: {
      data,
    },
  };
}

export default PartView;
