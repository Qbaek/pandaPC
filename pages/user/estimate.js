import {
  ThemeProvider,
  theme,
  Box,
  Input,
  Button,
  Text,
  Center,
} from "@chakra-ui/react";
import React, { useState, useEffect, useCallback, useRef } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { getUserInfo } from "../../provider/auth";
import { getStatementList } from "../api/cart";
import { check_vat } from "../../provider/common";
import { useRouter } from "next/router";

export default function EstimatePage() {
  const router = useRouter();
  const { ct_ids, type, od_id, cp_price } = router.query;
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [buyer, setBuyer] = useState("");
  const [date, setDate] = useState(new Date());
  const [datas, setDatas] = useState([]);
  const [discountCoupon, setDiscountCoupon] = useState(0);
  const [discountPoint, setDiscountPoint] = useState(0);
  const [vat, setVat] = useState(0);
  const [reel, setReel] = useState(0);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const printableAreaRef = useRef();
  const [misu, setOdMisu] = useState(0);
  // 주문합계(주문금액)
  const [cartTotalPrice, setCartTotalPrice] = useState(0);
  // 총주문금액(공급가액)
  const [totalPrice, setTotalPrice] = useState(0);
  // 최종결제금액
  const [allTotalPrice, setAllTotalPrice] = useState(0);
  // 구매주문번호(발주서번호)
  const [orderPurchaseNo, setOrderPurchaseNo] = useState("");

  // 기본 입력 데이터 가져오기
  const getData = async () => {
    try {
      const data = await getStatementList(ct_ids, od_id);
      // 장바구니일때는 이름을 현재 접속자에서 가져오고,
      // 주문내역일때는 주문자 데이터에서 이름 가져오기

      if (od_id) {
        setDiscountCoupon(Number(data.od_coupon));
        setDiscountPoint(Number(data.od_receipt_point));
        setBuyer(data.od_name);
        setDeliveryFee(Number(data.od_send_cost));
        setAllTotalPrice(Number(data.od_receipt_price) + Number(data.od_misu));
        setOdMisu(Number(data.od_misu));
        setOrderPurchaseNo(data.od_purchase_order_no);
      } else {
        const res = await getUserInfo();
        setBuyer(res.mb_name);
      }
      // 데이터 20개씩 정제하는 함수
      function makeData(data) {
        // 데이터에 필요한 요소만 가져오기
        if (ct_ids) {
          data = data.map((el) => {
            return {
              cart_it_name: el.cart_it_name,
              it_brand: el.it_brand,
              ct_sales_qty: el.ct_sales_qty,
              ct_unit_price: el.ct_unit_price,
              ct_price: el.ct_price,
            };
          });
        } else {
          let reel_fee = 0;
          let cart_price = 0;
          if (data.length < 0) {
            return;
          } else {
            // 취소인 것은 리스트에서 제외
            data = data.filter((el) => {
              return el.ct_status !== "취소";
            });
            data = data.map((el) => {
              reel_fee = Number(el.ct_reel_fee) + reel_fee;
              return {
                cart_it_name: el.it_name,
                it_brand: el.it_brand,
                ct_sales_qty: el.ct_sales_qty,
                ct_unit_price: el.ct_unit_price,
                ct_price: el.ct_price,
              };
            });
          }
          setReel(reel_fee);
        }
        // 16개 단위로 페이지마다 데이터를 넣기
        let pages = [];
        while (data.length !== 0) {
          pages.push(data.slice(0, 16));
          data.splice(0, 16);
        }
        // 마지막 페이지 공백은 빈칸으로 컬럼 20개까지 채우기
        let lastPage = pages[pages.length - 1];
        pages.pop(lastPage);
        let fillCnt = Number(lastPage.length) - 16;

        while (fillCnt !== 0) {
          let row = {
            cart_it_name: "",
            it_brand: "",
            ct_sales_qty: "",
            ct_unit_price: "",
          };
          lastPage.push(row);
          fillCnt++;
        }
        pages.push(lastPage);
        return pages;
      }

      if (data) {
        // 장바구니에서 거래명세서 및 견적서 출력 열때
        if (ct_ids) {
          var newData = await makeData(data.lists);
          setTotalPrice(+data.total_price);
          setCartTotalPrice(+data.cart_total_price);
          setReel(+data.reel_fee);
          setVat(check_vat(Number(data.cart_total_price)));
          setDeliveryFee(Number(data.delivery_fee));
        } else {
          // 주문상세에서 견적서 열때
          var newData = await makeData(data.items);

          if (data.od_settle_case == "신용거래") {
            setTotalPrice(
              Number(data.od_receipt_price) +
                Number(data.od_misu) -
                Number(data.od_receipt_point)
            );
            //마이페이지에서 거래명세서 및 견적서 출력 열때
          } else {
            setTotalPrice(
              Number(data.od_receipt_price) +
                Number(data.od_misu) -
                Number(data.od_cancel_price)
            );
          }

          //주문내역에서 확일때는 주문일자 강제 반영
          let od_payment_date = data.od_payment_date;
          if (od_payment_date) {
            setYear(od_payment_date.substr(0, 4));
            setMonth(od_payment_date.substr(5, 2));
            setDay(od_payment_date.substr(8, 2));
          }
          setDeliveryFee(Number(data.od_send_cost));
          setCartTotalPrice(Number(data.od_cart_price));
          setTotalPrice(Number(data.od_tax_mny));
          setVat(Number(data.od_vat_mny));
          setAllTotalPrice(
            Number(data.od_receipt_price) + Number(data.od_misu)
          );
        }
        setDatas(newData);
      }
    } catch (e) {
      console.log(e);
    }
  };

  // 페이지 안에서만 프린트 되도록 하는 함수
  const printArea = () => {
    const printContents = printableAreaRef.current?.innerHTML;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContents;
    window.print();
    window.location.reload();
    document.body.innerHTML = originalContents;
  };

  // input state 함수
  const handleBuyer = useCallback((e) => {
    setBuyer(e.target.value);
  });

  const getCurrentTime = () => {
    const currentTime = new Date();
    return currentTime;
  };
  useEffect(() => {
    getData();
  }, []);

  return (
    <>
      <ThemeProvider theme={theme}>
        <Box className="estimate-page">
          <Button
            className="estimate-page-print-btn "
            onClick={() => printArea()}
          >
            인쇄하기
          </Button>
          <Box
            className="flex-around"
            width="300px"
            paddingLeft="50px!important"
          >
            <Box height="50px" width="200px" paddingTop="15px">
              <Text>날짜변경</Text>
            </Box>
            <DatePicker
              className="order-Header__date__calendar"
              dateFormat="yyyy-MM-dd"
              selected={date}
              onChange={(date) => {
                setDay(date.getDate());
                setMonth(date.getMonth() + 1);
                setYear(date.getFullYear());
                setDate(date);
              }}
            />
          </Box>
          <Box className="flex-around" width="300px" marginBottom="20px">
            <Text width="100px" paddingLeft="20px">
              담당자 변경
            </Text>
            <Input
              width="120px"
              height="30px"
              onChange={handleBuyer}
              value={buyer}
              borderRadius="0px"
              marginLeft="10px"
              textAlign="center"
            />
          </Box>
          <div className="page" ref={printableAreaRef}>
            {/* 맵 적용할 부분 */}
            {datas
              ? datas.map((data, i) => (
                  <>
                    <div className="estimate-page-page subpage">
                      <div className="estimate-page-body">
                        <Center>
                          <h2 className="estimate-page-body__title">
                            {type === "invoice" ? "거래명세서" : "견적서"}
                          </h2>
                        </Center>
                        <div className="estimate-page-info">
                          <div className="estimate-page-info-buyer">
                            <div className="estimate-page-info-buyer__box">
                              <span></span>
                              <span></span>
                              <span></span>
                              <span></span>
                              <span></span>
                              <span></span>
                              <span></span>
                              <span>
                                {year ? year : getCurrentTime().getFullYear()}
                              </span>
                              <span>년</span>
                              <span>
                                {month
                                  ? month
                                  : getCurrentTime().getMonth() + 1}
                              </span>
                              <span>월</span>
                              <span>
                                {day ? day : getCurrentTime().getDate()}
                              </span>
                              <span>일</span>
                            </div>
                            <div className="estimate-page-info-buyer__box">
                              <span></span>
                              <span></span>
                              <span></span>
                              <span></span>
                              <span></span>
                              <span></span>
                              <span>{buyer}</span>
                              <span>귀하</span>
                            </div>
                            {od_id ? (
                              <div>
                                <span>주문번호:</span>
                                <span> </span>
                                <span>{od_id}</span>
                              </div>
                            ) : null}
                          </div>

                          <div>
                            <table
                              style={{
                                width: "330px",
                                height: "150px",
                                borderCollapse: "collapse",
                                border: "1px solid black",
                                textAlign: "center",
                              }}
                              border="1px solid black"
                              className="estimate-page__buyer-table"
                            >
                              <thead>
                                <tr>
                                  <td style={{ width: "120px" }}>사업자번호</td>
                                  <td colSpan="3">557-81-00960</td>
                                </tr>
                              </thead>
                              <tbody>
                                <tr>
                                  <td style={{ textAlign: "center" }}>상호</td>
                                  <td>파츠고(주)</td>
                                  <td>대표자명</td>
                                  <td className="estimate-page__siganture-box">
                                    <div>
                                      이종절{" "}
                                      <img
                                        className="estimate-page__siganture"
                                        src="/images/signature.png"
                                      />
                                    </div>
                                  </td>
                                </tr>
                                <tr>
                                  <td style={{ textAlign: "center" }}>
                                    사업장소재지
                                  </td>
                                  <td
                                    colSpan="3"
                                    style={{ textAlign: "center" }}
                                  >
                                    서울 강남구 테헤란로82길 15
                                  </td>
                                </tr>
                                <tr>
                                  <td>업태</td>
                                  <td>도매</td>
                                  <td>종목</td>
                                  <td>전자부품</td>
                                </tr>
                                <tr>
                                  <td style={{ textAlign: "center" }}>
                                    전화번호
                                  </td>
                                  <td
                                    colSpan="3"
                                    style={{ textAlign: "center" }}
                                  >
                                    070-4742-4989
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                        <Center>
                          <table
                            id="orderlist"
                            border="1 solid black"
                            style={{
                              borderCollapse: "collapse",
                              textAlign: "center",
                              width: "650px",
                              fontSize: "12px",
                            }}
                            className="estimate-page__orderlist"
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
                                공급가액
                                <Text fontSize="12px!important">
                                  (VAT 미포함)
                                </Text>
                              </th>
                            </thead>
                            <tbody>
                              {data.length > 0
                                ? data.map((el) => (
                                    <tr>
                                      <td style={{ height: "30px" }}>
                                        {el.cart_it_name}
                                      </td>
                                      <td>{el.it_brand}</td>
                                      <td>{el.ct_sales_qty}</td>
                                      <td
                                        style={{
                                          textAlign: "right",
                                          paddingRight: "10px",
                                        }}
                                      >
                                        {" "}
                                        {el.ct_unit_price
                                          ? `₩${Number(
                                              el.ct_unit_price
                                            ).toLocaleString()}`
                                          : ""}
                                      </td>
                                      <td
                                        style={{
                                          textAlign: "right",
                                          paddingRight: "10px",
                                        }}
                                      >
                                        {el.ct_unit_price
                                          ? `₩ ${Number(
                                              el.ct_price
                                            ).toLocaleString()}`
                                          : ""}
                                      </td>
                                    </tr>
                                  ))
                                : ""}
                              {/* 마지막 페이지만 합계 보여주기 */}
                              {i == datas.length - 1 ? (
                                <>
                                  <tr style={{ borderTop: "2px solid black" }}>
                                    <td
                                      style={{
                                        textAlign: "center",
                                        height: "30px",
                                      }}
                                    >
                                      주문합계(주문금액)
                                    </td>
                                    {ct_ids ? (
                                      <td
                                        colSpan="1"
                                        style={{
                                          textAlign: "center",
                                          height: "30px",
                                          paddingRight: "10px",
                                        }}
                                      >
                                        {`₩ ${cartTotalPrice.toLocaleString()} `}
                                      </td>
                                    ) : od_id ? (
                                      <td
                                        colSpan="1"
                                        style={{
                                          textAlign: "center",
                                          height: "30px",
                                          paddingRight: "10px",
                                        }}
                                      >
                                        {`₩ ${Number(
                                          cartTotalPrice
                                        ).toLocaleString()} `}
                                      </td>
                                    ) : (
                                      ""
                                    )}

                                    <td
                                      style={{
                                        textAlign: "center",
                                        height: "30px",
                                      }}
                                      colSpan="2"
                                    >
                                      할인쿠폰
                                    </td>
                                    {ct_ids ? (
                                      <td
                                        style={{
                                          textAlign: "center",
                                          height: "30px",
                                          paddingRight: "10px",
                                        }}
                                      >
                                        {`₩ ${Number(
                                          cp_price
                                        ).toLocaleString()}`}
                                      </td>
                                    ) : (
                                      <td
                                        style={{
                                          textAlign: "center",
                                          height: "30px",
                                          paddingRight: "10px",
                                        }}
                                      >
                                        {`₩ ${discountCoupon.toLocaleString()}`}
                                      </td>
                                    )}
                                  </tr>

                                  <tr style={{ borderTop: "2px solid black" }}>
                                    <td
                                      style={{
                                        textAlign: "center",
                                        height: "30px",
                                      }}
                                    >
                                      총 주문금액(공급가액)
                                    </td>
                                    {ct_ids ? (
                                      <td
                                        colSpan="1"
                                        style={{
                                          textAlign: "center",
                                          height: "30px",
                                          paddingRight: "10px",
                                        }}
                                      >
                                        {`₩ ${Number(
                                          cartTotalPrice - cp_price
                                        ).toLocaleString()} `}
                                      </td>
                                    ) : (
                                      <td
                                        colSpan="1"
                                        style={{
                                          textAlign: "center",
                                          height: "30px",
                                          paddingRight: "10px",
                                        }}
                                      >
                                        {`₩ ${Number(
                                          totalPrice
                                        ).toLocaleString()} `}
                                      </td>
                                    )}

                                    <td
                                      style={{
                                        textAlign: "center",
                                        height: "30px",
                                      }}
                                      colSpan="2"
                                    >
                                      부가세
                                    </td>
                                    {ct_ids ? (
                                      <td
                                        colSpan="2"
                                        style={{
                                          textAlign: "center",
                                          height: "30px",
                                          paddingRight: "10px",
                                        }}
                                      >{`₩ ${Math.round(
                                        (cartTotalPrice - cp_price) * 0.1
                                      ).toLocaleString()} `}</td>
                                    ) : (
                                      <td
                                        colSpan="2"
                                        style={{
                                          textAlign: "center",
                                          height: "30px",
                                          paddingRight: "10px",
                                        }}
                                      >{`₩ ${vat.toLocaleString()} `}</td>
                                    )}
                                  </tr>
                                  <tr>
                                    <td
                                      style={{
                                        textAlign: "center",
                                        height: "30px",
                                      }}
                                    >
                                      Reel
                                    </td>
                                    {/* <td
                                      colSpan="2"
                                      style={{
                                        textAlign: "right",
                                        height: "30px",
                                        paddingRight: "10px",
                                      }}
                                    >
                                      <Text>
                                        {reel
                                          ? `₩ ${reel.toLocaleString()} `
                                          : ""}
                                      </Text>
                                    </td> */}
                                    <td
                                      colSpan="2"
                                      style={{
                                        textAlign: "center",
                                        height: "30px",
                                        paddingRight: "10px",
                                      }}
                                    >
                                      배송비
                                    </td>
                                    <td
                                      colSpan="2"
                                      style={{
                                        textAlign: "center",
                                        height: "30px",
                                        paddingRight: "10px",
                                      }}
                                    >
                                      포인트
                                    </td>
                                  </tr>

                                  {ct_ids ? (
                                    <tr>
                                      <td
                                        style={{
                                          textAlign: "center",
                                          height: "30px",
                                        }}
                                      >
                                        <Text>{`₩ ${reel.toLocaleString()}`}</Text>
                                      </td>
                                      <td
                                        colSpan="2"
                                        paddingRight="10px"
                                        style={{
                                          textAlign: "center",
                                          paddingRight: "10px",
                                        }}
                                      >
                                        <Text>{`₩ ${deliveryFee.toLocaleString()} `}</Text>
                                      </td>
                                      <td
                                        colSpan="2"
                                        paddingRight="10px"
                                        style={{
                                          textAlign: "center",
                                          paddingRight: "10px",
                                        }}
                                      >
                                        <Text>{`₩ ${discountPoint.toLocaleString()} `}</Text>
                                      </td>
                                    </tr>
                                  ) : od_id ? (
                                    <tr>
                                      <td
                                        style={{
                                          textAlign: "center",
                                          height: "30px",
                                        }}
                                      >
                                        <Text>{`₩ ${reel.toLocaleString()}`}</Text>
                                      </td>
                                      <td
                                        colSpan="2"
                                        paddingRight="10px"
                                        style={{
                                          textAlign: "center",
                                          paddingRight: "10px",
                                        }}
                                      >
                                        <Text>{`₩ ${deliveryFee.toLocaleString()} `}</Text>
                                      </td>
                                      <td
                                        colSpan="2"
                                        paddingRight="10px"
                                        style={{
                                          textAlign: "center",
                                          paddingRight: "10px",
                                        }}
                                      >
                                        <Text>{`₩ ${discountPoint.toLocaleString()} `}</Text>
                                      </td>
                                    </tr>
                                  ) : (
                                    ""
                                  )}
                                  <tr className="estimate-page__total">
                                    <td
                                      style={{
                                        fontSize: "14px",
                                        height: "40px",
                                      }}
                                    >
                                      최종결제금액
                                    </td>
                                    {ct_ids ? (
                                      <td
                                        colSpan="5"
                                        style={{ textAlign: "center" }}
                                      >
                                        <div
                                          style={{
                                            display: "flex",
                                            marginLeft: "200px",
                                          }}
                                        >
                                          <Text fontSize="14px">
                                            ₩{" "}
                                            {` 
                                            ${Number(
                                              cartTotalPrice -
                                                cp_price +
                                                Math.floor(
                                                  Math.round(
                                                    (cartTotalPrice -
                                                      cp_price) *
                                                      0.1
                                                  )
                                                ) +
                                                deliveryFee +
                                                reel -
                                                discountPoint
                                            ).toLocaleString()}
                                          `}
                                          </Text>
                                        </div>
                                      </td>
                                    ) : od_id ? (
                                      <td
                                        colSpan="5"
                                        style={{ textAlign: "center" }}
                                      >
                                        <div
                                          style={{
                                            display: "flex",
                                            marginLeft: "200px",
                                          }}
                                        >
                                          <Text fontSize="14px">
                                            ₩{" "}
                                            {`${allTotalPrice.toLocaleString()}
                                          `}
                                          </Text>
                                        </div>
                                      </td>
                                    ) : (
                                      ""
                                    )}
                                  </tr>
                                </>
                              ) : (
                                ""
                              )}
                            </tbody>
                          </table>
                        </Center>
                        {i == datas.length - 1 && (
                          <h3
                            style={{
                              pageBreakBefore: "avoid",
                              textAlign: "center",
                            }}
                          >
                            - 구매주문번호(발주서번호) : {orderPurchaseNo}{" "}
                            <br />
                            - 상위 제품의 재고와 가격은 주문/결제 페이지에서
                            변경될 수 있습니다. <br />- 포인트 사용시 최종
                            결제금액이 변동될 수 있으므로, 포인트 적용
                            거래명세서를 요청시 별도 있습니다. <br />
                          </h3>
                        )}
                      </div>
                    </div>
                  </>
                ))
              : ""}
          </div>
        </Box>
      </ThemeProvider>
    </>
  );
}
