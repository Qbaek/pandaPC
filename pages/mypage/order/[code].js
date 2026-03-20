import {
  Box,
  Center,
  Heading,
  Flex,
  Button,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Text,
  Link,
  Input,
} from "@chakra-ui/react";
import { GetCookie, SetCookie } from "../../../provider/common";
import BaseLayout from "../../../components/base_layout";
import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useRouter } from "next/router";
import { GetCartCnt, toXlsx, excelDown } from "../../api/cart";

// 전역변수
const axios = require("axios").default;

export default function OrderDetail() {
  const router = useRouter();
  const { code } = router.query;

  const [ordernData, setOrdernData] = useState("");
  const [odBankAccount, setOdBankAccount] = useState("");
  const [odId, setOdId] = useState([]);
  const [items, setItems] = useState([]);
  const [reel, setReel] = useState("");

  useEffect(async () => {
    getData();
  }, []);

  // 주문내역 데이터 불러오기
  const getData = async () => {
    try {
      const URL = process.env.MASTER_URL + `/api/v2/order/${code}`;
      const res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${await GetCookie("token")}`,
        },
      });
      if (res.data.data.od_bank_account) {
        setOdBankAccount(JSON.parse(res.data.data.od_bank_account));
      }
      setOdId(res.data.data.od_id);
      setOrdernData(res.data.data);
      setItems(res.data.data.items);

      function makeReel(data) {
        const result = data.reduce((acc, cur) => {
          if (cur.ct_reel_fee) {
            return acc + cur.ct_reel_fee;
          } else {
            return;
          }
        }, 0);
        return result;
      }
      setReel(makeReel(res.data.data.items));
    } catch (e) {
      alert("없는 주문번호입니다.");
      location.href = "/";
    }
  };
  return (
    <BaseLayout>
      <Box className="center">
        <Flex
          color="white"
          templateRows="repeat(2, 1fr)"
          templateColumns="repeat(5, 1fr)"
          gap={4}
        >
          <Center w="200px" h="130px" bg="#E53E3E" className="parent">
            <Breadcrumb
              w="100%"
              fontWeight="medium"
              fontSize="sm"
              mt="1"
              paddingBottom="4"
              className="children "
            >
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href="#">마이페이지</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem isCurrentPage color="#E53E3E" fontWeight="bold">
                <BreadcrumbLink href="#">주문내역</BreadcrumbLink>
              </BreadcrumbItem>
            </Breadcrumb>
            <Heading as="h4" size="md" color="white" letterSpacing="-1px">
              마이페이지
            </Heading>
            <Box className="layout-category flex-center">
              <Box className="layout__category-box">
                <Link href="/mypage/info">회원정보 수정</Link>
                <Link fontWeight="bold" href="/mypage/orders">
                  주문내역
                </Link>
                <Link href="/mypage/shipping">배송지관리</Link>
                <Link href="/mypage/coupon">쿠폰</Link>
                <Link href="/mypage/point">포인트</Link>
                <Link href="/mypage/wishlist">찜 리스트</Link>
                <Link href="/estimate/lists">견적내역</Link>
              </Box>
            </Box>
          </Center>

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
                주문 상세
              </Heading>
              <Box className="order-detail-header flex-column-center">
                <Box className="order-detail-header-textbox">
                  <Text>상태 :</Text>
                  <Text>{ordernData.od_status} </Text>
                  <Box />
                </Box>
                <Box className="order-detail-header-textbox">
                  <Text paddingTop="5px">주문번호 :</Text>
                  <Text paddingTop="5px">{code}</Text>
                  <Box className="flex-around" width="250px">
                    <Button
                      className="order-detail-header-btns"
                      onClick={() =>
                        ordernData.od_status !== "취소"
                          ? window.open(
                              `/user/estimate?type=invoice&ct_ids=&od_id=${odId}`,
                              "_blank",
                              "width=850, height=600, menubar=no, status=no, toolbar=no"
                            )
                          : alert("취소는 거래명세서를 출력 할수 없습니다. ")
                      }
                      // onClick={() => show_invoice(code)}
                    >
                      거래명세서
                    </Button>
                    <Button
                      className="order-detail-header-btns"
                      onClick={() =>
                        ordernData.od_status !== "취소"
                          ? window.open(
                              `/user/estimate?type=cart&ct_ids=&od_id=${odId}`,
                              "_blank",
                              "width=850, height=600, menubar=no, status=no, toolbar=no"
                            )
                          : alert("취소는 견적서를 출력 할수 없습니다. ")
                      }
                    >
                      견적서
                    </Button>
                    {ordernData.od_status !== "취소" ? (
                      <Button
                        className="order-detail-header-btns"
                        onClick={() => excelDown("order", odId)}
                      >
                        {" "}
                        엑셀 다운로드
                      </Button>
                    ) : (
                      <Button
                        className="order-detail-header-btns"
                        onClick={() => alert("취소는 다운로드 할수 없습니다.")}
                      >
                        {" "}
                        엑셀 다운로드
                      </Button>
                    )}
                  </Box>
                </Box>
              </Box>
            </Box>
            <Center
              bg="#fff"
              w="750px"
              color="#333"
              mt="2"
              fontSize="13"
              paddingRight="20px"
              className="mypage-body flex-column-center"
            >
              <Table variant="simple" width="700px">
                <Thead>
                  <Tr className="order-table_title" bg="#f9f9f9">
                    <Th className="order-table_od_id" fontSize="16px">
                      상품명
                    </Th>
                    <Th className="order-table_it_name" fontSize="16px">
                      공급가액(VAT미포함)
                    </Th>
                    <Th className="order-table_od_price" fontSize="16px">
                      수량
                    </Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {ordernData
                    ? ordernData.items.map((item) => (
                        <Tr>
                          <Td className="order-table_od_id">{item.it_name}</Td>
                          <Td className="order-table_it_name" fontSize="15px">
                            {Number(item.ct_price).toLocaleString()} 원
                          </Td>
                          <Td className="order-table_od_price">
                            {Number(item.ct_qty).toLocaleString()}
                          </Td>
                        </Tr>
                      ))
                    : ""}
                </Tbody>
              </Table>
              {/* payinfo */}
              <Box className="order-deatil__payinfo-box">
                <Text className="order-deatil__payinfo-title">결제금액</Text>
                {/* <Box className="order-deatil__payinfo-contents">
                  <Text>상품금액</Text>
                  <Text>
                    {ordernData.od_cart_price
                      ? (
                          Number(ordernData.od_cart_price) -
                          Number(ordernData.od_cancel_price)
                        ).toLocaleString()
                      : ""}{" "}
                    원
                  </Text>
                  <Box />
                </Box>
                <Box className="order-deatil__payinfo-contents">
                  <Text>배송비</Text>
                  <Text>
                    {ordernData
                      ? `${Number(ordernData.od_send_cost).toLocaleString()} 원`
                      : ""}
                  </Text>
                  <Box />
                </Box>
                <Box className="order-deatil__payinfo-contents">
                  <Text>주문금액</Text>
                  <Text>
                    {ordernData
                      ? `${Number(
                          ordernData.od_cart_price +
                            Number(ordernData.od_vat_mny) +
                            Number(ordernData.od_send_cost) -
                            Number(ordernData.od_cancel_price)
                        ).toLocaleString()} 원`
                      : ""}
                  </Text>
                  <Box />
                </Box>
                {ordernData.od_status == "취소" ? (
                  <Box className="order-deatil__payinfo-contents">
                    <Text>취소금액</Text>
                    <Text color="red">
                      (-){Number(ordernData.od_cancel_price).toLocaleString()}{" "}
                      원
                    </Text>
                    <Box />
                  </Box>
                ) : (
                  ""
                )} */}

                <Box className="order-deatil__payinfo-contents">
                  <Text>결제(예정)금액</Text>
                  {ordernData.od_status == "취소" ? (
                    <Text>
                      -{Number(ordernData.od_cancel_price).toLocaleString()} 원
                    </Text>
                  ) : ordernData ? (
                    <Text>
                      {(
                        Number(ordernData.od_receipt_price) +
                        Number(ordernData.od_misu)
                      ).toLocaleString()}{" "}
                      원
                    </Text>
                  ) : (
                    ""
                  )}
                  <Box />
                </Box>
              </Box>
              <Box className="order-deatil__payinfo-box">
                <Text className="order-deatil__payinfo-title">결제정보</Text>
                <Box className="order-deatil__payinfo-contents">
                  <Text>주문번호</Text>
                  <Text>{ordernData.od_id}</Text>
                  <Box />
                </Box>
                <Box className="order-deatil__payinfo-contents">
                  <Text>주문일시</Text>
                  <Text>{ordernData.od_time}</Text>
                  <Box />
                </Box>
                <>
                  {ordernData.imp_uid ? (
                    <Box className="order-deatil__payinfo-contents">
                      <Text>승인번호</Text>
                      <Text>{ordernData.imp_uid}</Text>
                      <Box />
                    </Box>
                  ) : (
                    ""
                  )}
                </>

                <Box className="order-deatil__payinfo-contents">
                  <Text>결제방식</Text>
                  <Text>{ordernData.od_settle_case}</Text>
                  <Box />
                </Box>
                <Box className="order-deatil__payinfo-contents">
                  <Text>결제금액</Text>
                  <Text>
                    {ordernData
                      ? `${Number(
                          ordernData.od_receipt_price
                        ).toLocaleString()} 원`
                      : ""}
                  </Text>
                  <Box />
                </Box>
                <>
                  {odBankAccount ? (
                    <Box className="order-deatil__payinfo-contents">
                      <Text>입금확인금액</Text>
                      <Text>
                        {Number(ordernData.od_receipt_price).toLocaleString()}{" "}
                        원
                      </Text>
                      <Box />
                    </Box>
                  ) : (
                    ""
                  )}
                </>
                <>
                  {odBankAccount ? (
                    <>
                      <Box className="order-deatil__payinfo-contents">
                        <Text>은행명</Text>
                        <Text>{odBankAccount.bank_name}</Text>
                        <Box />
                      </Box>
                      <Box className="order-deatil__payinfo-contents">
                        <Text>가상계좌</Text>
                        <Text>{odBankAccount.account}</Text>
                        <Box />
                      </Box>
                      <Box className="order-deatil__payinfo-contents">
                        <Text>예금주</Text>
                        <Text> {odBankAccount.holder} </Text>
                        <Box />
                      </Box>
                    </>
                  ) : (
                    ""
                  )}
                </>
                <>
                  {odBankAccount ? (
                    <Box className="order-deatil__payinfo-contents">
                      <Text>구매영수증</Text>
                      <Button className="order-deatil__recipt-view">
                        구매영수증 보기
                      </Button>
                      <Box />
                    </Box>
                  ) : (
                    ""
                  )}
                </>
                <>
                  {odBankAccount ? (
                    <Box className="order-deatil__payinfo-contents">
                      <Text>세금계산서</Text>
                      <Text>
                        {ordernData.taxbill ? ordernData.taxbill.memo : ""}
                      </Text>
                      <Box />
                    </Box>
                  ) : (
                    ""
                  )}
                </>
                <Box className="order-deatil__payinfo-contents">
                  <Text>구매주문번호</Text>
                  <Text>
                    {ordernData.od_purchase_order_no
                      ? ordernData.od_purchase_order_no
                      : "-"}
                  </Text>
                  <Box />
                </Box>
              </Box>
              <Box className="order-deatil__payinfo-box">
                <Text className="order-deatil__payinfo-title">배송정보</Text>
                <Box className="order-deatil__payinfo-contents">
                  <Text>받는분</Text>
                  <Text>{ordernData.od_b_name}</Text>
                  <Box />
                </Box>
                <Box className="order-deatil__payinfo-contents">
                  <Text>연락처</Text>
                  <Text>{ordernData.od_b_hp}</Text>
                  <Box />
                </Box>
                <Box className="order-deatil__payinfo-contents">
                  <Text>배송지</Text>
                  <Text>
                    {ordernData.od_b_addr1} {ordernData.od_b_addr2}
                  </Text>
                  <Box />
                </Box>
                <Center>
                  <Link
                    className="order-deatil__back flex-center"
                    href="/mypage/orders"
                  >
                    목록으로
                  </Link>
                </Center>
              </Box>
              {/* ================= 엑셀다운로드 테이블 =================*/}
              <Box className="hidden-table">
                <table
                  id="table-to-xls"
                  style={{
                    borderCollapse: "collapse",
                    textAlign: "center",
                    width: "650px",
                    fontSize: "12px",
                  }}
                >
                  <thead>
                    <th
                      style={{
                        width: "25%",
                        height: "40px",
                        backgroundColor: "rgba(178, 190, 195,0.2)",
                      }}
                    >
                      품목
                    </th>
                    <th
                      style={{
                        width: "25%",
                        height: "40px",
                        backgroundColor: "rgba(178, 190, 195,0.2)",
                      }}
                    >
                      브랜드
                    </th>
                    <th
                      style={{
                        width: "13%",
                        height: "40px",
                        backgroundColor: "rgba(178, 190, 195,0.2)",
                      }}
                    >
                      구매처
                    </th>
                    <th
                      style={{
                        width: "7%",
                        height: "40px",
                        backgroundColor: "rgba(178, 190, 195,0.2)",
                      }}
                    >
                      수량
                    </th>
                    <th
                      style={{
                        width: "13%",
                        height: "40px",
                        backgroundColor: "rgba(178, 190, 195,0.2)",
                      }}
                    >
                      단가
                    </th>
                    <th
                      style={{
                        width: "17%",
                        height: "40px",
                        backgroundColor: "rgba(178, 190, 195,0.2)",
                      }}
                    >
                      공급가액<Text fontSize="2px!important">(VAT 미포함)</Text>
                    </th>
                  </thead>
                  <tbody>
                    {items.map((el) => (
                      <tr>
                        <td style={{ height: "30px" }}>{el.it_name}</td>
                        <td>{el.it_brand}</td>
                        <td>{el.it_maker}</td>
                        <td>{el.ct_qty}</td>
                        <td>
                          {" "}
                          {el.ct_unit_price
                            ? `₩${Number(el.ct_unit_price).toLocaleString()}`
                            : ""}
                        </td>
                        <td>
                          {el.ct_unit_price
                            ? `₩ ${Number(el.ct_price).toLocaleString()}`
                            : ""}
                        </td>
                      </tr>
                    ))}
                    <tr style={{ borderTop: "2px solid black" }}>
                      <td style={{ textAlign: "center", height: "30px" }}>
                        Reel
                      </td>
                      <td colSpan="5" style={{ textAlign: "center" }}>
                        <div style={{ display: "flex", marginLeft: "200px" }}>
                          <Text>
                            {reel
                              ? `₩ ${reel.toLocaleString()} ( 부가세 포함 )`
                              : "0원"}
                          </Text>
                          {/* <Text
                          color="gray"
                          paddingLeft="20px!important"
                          paddingTop="10px"
                          fontSize="5px"
                        >
                          {`(부가세 :₩ ${this.state.reelVat.toLocaleString()})`}
                        </Text> */}
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ textAlign: "center", height: "30px" }}>
                        배송비
                      </td>
                      <td colSpan="5" style={{ textAlign: "center" }}>
                        <div style={{ display: "flex", marginLeft: "200px" }}>
                          <Text>
                            {ordernData.delivery_fee
                              ? `₩ ${Number(
                                  ordernData.delivery_fee
                                ).toLocaleString()} ( 부가세 포함 )`
                              : "0원"}{" "}
                          </Text>
                        </div>
                      </td>
                    </tr>
                    <tr className="estimate-page__total">
                      <td>합계</td>
                      <td colSpan="5" style={{ textAlign: "center" }}>
                        <div style={{ display: "flex", marginLeft: "200px" }}>
                          <Text>
                            ₩{" "}
                            {(
                              Number(ordernData.od_receipt_price) +
                              Number(ordernData.od_misu) -
                              Number(ordernData.od_cancel_price) -
                              Number(ordernData.od_receipt_point)
                            ).toLocaleString()}{" "}
                          </Text>{" "}
                          <Text
                            color="gray"
                            paddingLeft="10px!important"
                            paddingTop="10px"
                            fontSize="5px"
                          >
                            {/* {`(부가세 :₩ ${this.state.vat.toLocaleString()})`} */}
                          </Text>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </Box>
            </Center>
          </Box>
        </Flex>
      </Box>
    </BaseLayout>
  );
}
