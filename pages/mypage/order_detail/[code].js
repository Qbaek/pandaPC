import { Box, Button } from "@chakra-ui/react";
import { GetCookie } from "../../../provider/common";
import BaseLayout from "../../../components/base_layout";
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { useRouter } from "next/router";
import { excelDown } from "../../api/cart";

const axios = require("axios").default;

export default function MypageIndexDetail() {
  const router = useRouter();
  const { code } = router.query;
  const [ordernData, setOrdernData] = useState("");
  const [odBankAccount, setOdBankAccount] = useState("");
  const [odId, setOdId] = useState([]);
  const [trackingInfo, setTrackingInfo] = useState({});
  const [title, setTitle] = useState("주문내역");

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
      await getDeliveryStatus(res.data.data.items);
    } catch (e) {
      console.log(e);
      alert("없는 주문번호입니다.");
      location.href = "/";
    }
  };

  const getDeliveryStatus = async (cartDatas) => {
    for (const row of cartDatas) {
      const URL =
        process.env.PANDA_API_URL + `/api/order/deliveryStatus/${row.ct_id}`;
      const res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${await GetCookie("token")}`,
        },
      });
      if (res.data.status === 200) {
        setTrackingInfo((prev) => ({
          ...prev,
          [row.ct_id]: res.data.data.cr_invoice,
        }));
      }
    }
  };

  const goToMore = async (e) => {
    if (e.target.value === "main") {
      router.push("/mypage/home?path=main");
    } else if (e.target.value === "info") {
      router.push("/mypage/home?path=info");
    } else if (e.target.value === "point") {
      router.push("/mypage/home?path=point");
    } else if (e.target.value === "address") {
      router.push("/mypage/home?path=address");
    } else if (e.target.value === "coupon") {
      router.push("/mypage/home?path=coupon");
    } else if (e.target.value === "wishlist") {
      router.push("/mypage/home?path=wishlist");
    } else if (e.target.value === "order") {
      router.push("/mypage/home?path=order");
    }
  };

  // 배송 추적 링크를 생성하는 함수
  const renderTrackingLink = (trackingNumber) => {
    if (trackingNumber) {
      return (
        <a
          href={`https://www.ilogen.com/web/personal/trace/${Number(
            trackingNumber
          )}`}
          target="_blank"
          rel="noreferrer"
          className="mypage_order_items_trace"
        >
          배송추적
        </a>
      );
    } else {
      return (
        <a href="#" className="mypage_order_items_trace disabled">
          배송추적
        </a>
      );
    }
  };

  const menuList = [
    "마이페이지",
    "회원정보",
    "주문내역",
    "배송지 관리",
    "포인트",
    "쿠폰",
    "찜리스트",
  ];

  const transferMenu = async (e) => {
    router.push(`/mypage/home?path=${e.target.value}`);
  };

  return (
    <BaseLayout>
      <Box className="mypage">
        <Box className="mypage_menu">
          <ul>
            <>
              <li
                key="main"
                className={title === "main" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="main">
                  마이페이지
                </button>
              </li>
              <li
                key="info"
                className={title === "info" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="info">
                  회원정보
                </button>
              </li>
              <li key="order" className="order active">
                <button onClick={transferMenu} value="order">
                  주문내역
                </button>
              </li>
              <li
                key="address"
                className={title === "address" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="address">
                  배송지 관리
                </button>
              </li>
              <li
                key="point"
                className={title === "point" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="point">
                  포인트
                </button>
              </li>
              <li
                key="coupon"
                className={title === "coupon" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="coupon">
                  쿠폰
                </button>
              </li>
              <li
                key="wishlist"
                className={title === "wishlist" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="wishlist">
                  찜리스트
                </button>
              </li>
            </>
          </ul>
        </Box>
        <Box className="mypage_content mypage_order_detail">
          <div className="center-body">
            <h1>주문상세</h1>
            <div className="mypage_order_detail_table">
              <table>
                <tbody className="mypage_info_body">
                  <tr>
                    <th>상태</th>
                    <td>
                      <span>{ordernData.od_status}</span>
                    </td>
                  </tr>
                  <tr>
                    <th>주문정보</th>
                    <td>
                      <span>{code}</span>
                      <div className="mypage_order_code_btn">
                        <Button
                          className="order-detail-header-btns"
                          onClick={() =>
                            ordernData.od_status !== "취소"
                              ? window.open(
                                  `/user/estimate?type=invoice&ct_ids=&od_id=${odId}`,
                                  "_blank",
                                  "width=850, height=600, menubar=no, status=no, toolbar=no"
                                )
                              : alert(
                                  "취소는 거래명세서를 출력 할수 없습니다. "
                                )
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
                            onClick={() =>
                              alert("취소는 다운로드 할수 없습니다.")
                            }
                          >
                            {" "}
                            엑셀 다운로드
                          </Button>
                        )}
                        {ordernData.imp_uid ? (
                          <Button
                            className="order-detail-header-btns"
                            onClick={() =>
                              showReceipt(
                                "https://iniweb.inicis.com/receipt/iniReceipt.jsp?noTid=" +
                                  ordernData.imp_uid +
                                  "&noMethod=1",
                                "4",
                                ordernData.od_id
                              )
                            }
                          >
                            카드매출전표
                          </Button>
                        ) : (
                          ""
                        )}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>

              <table>
                <thead className="mypage_order_head">
                  <tr>
                    <th>상품명</th>
                    <th>공급가액(VAT 미포함)</th>
                    <th>수량</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody className="mypage_order_detail_body">
                  {ordernData
                    ? ordernData.items.map((item) => (
                        <tr style={{ height: "50px !important" }}>
                          <td>
                            <span>{item.it_name}</span>
                          </td>
                          <td>
                            <span>
                              {Number(item.ct_price).toLocaleString()} 원
                            </span>
                          </td>
                          <td>
                            <span> {Number(item.ct_qty).toLocaleString()}</span>
                          </td>
                          <td>
                            <span>
                              {renderTrackingLink(trackingInfo[item.ct_id])}
                            </span>
                          </td>
                        </tr>
                      ))
                    : ""}
                </tbody>
              </table>

              <table>
                <tbody className="mypage_info_body">
                  <tr>
                    <th>결제(예정)금액</th>
                    <td>
                      {ordernData.od_status == "취소" ? (
                        <span>
                          -{Number(ordernData.od_cancel_price).toLocaleString()}{" "}
                          원
                        </span>
                      ) : ordernData ? (
                        <span>
                          {(
                            Number(ordernData.od_receipt_price) +
                            Number(ordernData.od_misu)
                          ).toLocaleString()}{" "}
                          원
                        </span>
                      ) : (
                        ""
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>

              <table>
                <tbody className="mypage_info_body">
                  <tr>
                    <th>주문번호</th>
                    <td>
                      <span>{ordernData.od_id}</span>
                    </td>
                  </tr>
                  <tr>
                    <th>주문일시</th>
                    <td>
                      <span>{ordernData.od_time}</span>
                    </td>
                  </tr>
                  {ordernData.imp_uid ? (
                    <tr>
                      <th>승인번호</th>
                      <td>
                        <span>{ordernData.imp_uid}</span>
                      </td>
                    </tr>
                  ) : (
                    ""
                  )}
                  <tr>
                    <th>결제방식</th>
                    <td>
                      <span>{ordernData.od_settle_case}</span>
                    </td>
                  </tr>
                  <tr>
                    <th>결제금액</th>
                    <td>
                      <span>
                        {ordernData
                          ? `${Number(
                              ordernData.od_receipt_price
                            ).toLocaleString()} 원`
                          : ""}
                      </span>
                    </td>
                  </tr>
                  {odBankAccount ? (
                    <tr>
                      <th>입금확인금액</th>

                      <td>
                        <span>
                          {Number(ordernData.od_receipt_price).toLocaleString()}
                        </span>
                        원
                      </td>
                    </tr>
                  ) : (
                    ""
                  )}
                  <>
                    {odBankAccount ? (
                      <>
                        <tr>
                          <th>은행명</th>
                          <td>
                            <span>{odBankAccount.bank_name}</span>
                          </td>
                        </tr>
                        <tr>
                          <th>가상계좌</th>
                          <td>
                            <span>{odBankAccount.account}</span>
                          </td>
                        </tr>
                        <tr>
                          <th>예금주</th>
                          <td>
                            <span>{odBankAccount.holder}</span>
                          </td>
                        </tr>
                      </>
                    ) : (
                      ""
                    )}
                  </>
                  {odBankAccount ? (
                    <tr>
                      <th>구매영수증</th>
                      <td>
                        <span>
                          <button className="mypage_purchase_receipt_btn">
                            구매영수증 보기
                          </button>
                        </span>
                      </td>
                    </tr>
                  ) : (
                    ""
                  )}
                  {odBankAccount ? (
                    <tr>
                      <th>세금계산서</th>
                      <td>
                        <span>
                          {ordernData.taxbill ? ordernData.taxbill.memo : ""}
                        </span>
                      </td>
                    </tr>
                  ) : (
                    ""
                  )}
                  <tr>
                    <th>구매주문번호</th>
                    <td>
                      <span>
                        {ordernData.od_purchase_order_no
                          ? ordernData.od_purchase_order_no
                          : "-"}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>

              <table>
                <tbody className="mypage_info_body">
                  <tr>
                    <th>받는분</th>
                    <td>
                      <span>{ordernData.od_b_name}</span>
                    </td>
                  </tr>
                  <tr>
                    <th>연락처</th>
                    <td>
                      <span>{ordernData.od_b_hp}</span>
                    </td>
                  </tr>
                  <tr>
                    <th>배송지</th>
                    <td>
                      <span>
                        {ordernData.od_b_addr1} {ordernData.od_b_addr2}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="mypage_order_detail_back_btn">
                {" "}
                <button
                  value="주문내역"
                  onClick={goToMore}
                  className="mypage_order_goback_list"
                >
                  {" "}
                  목록으로
                </button>{" "}
              </div>
            </div>
            <div className="mypage_order_detail_mobile">
              <ul className="mypage_order_detail_lists">
                <li>
                  <span>상태 :</span>
                  <p>{ordernData.od_status}</p>
                </li>
                <li>
                  <span>주문정보. :</span>
                  <p> {code}</p>
                  <div className="order_detail_listS_btns">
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
                    {ordernData.imp_uid ? (
                      <Button
                        className="order-detail-header-btns"
                        onClick={() =>
                          showReceipt(
                            "https://iniweb.inicis.com/receipt/iniReceipt.jsp?noTid=" +
                              ordernData.imp_uid +
                              "&noMethod=1",
                            "4",
                            ordernData.od_id
                          )
                        }
                      >
                        카드매출전표
                      </Button>
                    ) : (
                      ""
                    )}
                  </div>
                </li>
              </ul>

              <ul className="mypage_order_detail_lists">
                {ordernData
                  ? ordernData.items.map((item) => (
                      <>
                        <li>
                          <span>상품명 :</span>
                          <p>{item.it_name}</p>
                        </li>
                        <li>
                          <span>공급가액(VAT 미포함) :</span>
                          <p>{Number(item.ct_price).toLocaleString()}</p>
                        </li>
                        <li>
                          <span>수량 :</span>
                          <p> {Number(item.ct_qty).toLocaleString()}</p>
                        </li>
                        <li className="order_detail_last">
                          <span>
                            {renderTrackingLink(trackingInfo[item.ct_id])}
                          </span>
                        </li>
                      </>
                    ))
                  : ""}
              </ul>

              <ul className="mypage_order_detail_lists">
                <li>
                  <span>결제(예정)금액 :</span>
                  <p>
                    {ordernData.od_status == "취소" ? (
                      <>
                        -{Number(ordernData.od_cancel_price).toLocaleString()}원
                      </>
                    ) : ordernData ? (
                      <>
                        {(
                          Number(ordernData.od_receipt_price) +
                          Number(ordernData.od_misu)
                        ).toLocaleString()}{" "}
                        원
                      </>
                    ) : (
                      ""
                    )}
                  </p>
                </li>
              </ul>

              <ul className="mypage_order_detail_lists">
                <li>
                  <span>주문번호 :</span>
                  <p>{ordernData.od_id}</p>
                </li>
                <li>
                  <span>주문일시 :</span>
                  <p>{ordernData.od_time}</p>
                </li>
                {ordernData.imp_uid ? (
                  <li>
                    <span>승인번호 :</span>
                    <p>{ordernData.imp_uid}</p>
                  </li>
                ) : (
                  ""
                )}
                <li>
                  <span>결제방식 :</span>
                  <p>{ordernData.od_settle_case}</p>
                </li>

                <li>
                  <span>결제금액 :</span>
                  <p>
                    {ordernData
                      ? `${Number(
                          ordernData.od_receipt_price
                        ).toLocaleString()} 원`
                      : ""}
                  </p>
                </li>

                {odBankAccount ? (
                  <li>
                    <span>입금확인금액 :</span>

                    <p>
                      {Number(ordernData.od_receipt_price).toLocaleString()}
                    </p>
                  </li>
                ) : (
                  ""
                )}

                {odBankAccount ? (
                  <>
                    <li>
                      <span>은행명 :</span>
                      <p>{odBankAccount.bank_name}</p>
                    </li>
                    <li>
                      <span>가상계좌 :</span>
                      <p>{odBankAccount.account}</p>
                    </li>
                    <li>
                      <span>예금주 :</span>
                      <p>{odBankAccount.holder}</p>
                    </li>
                  </>
                ) : (
                  ""
                )}

                {odBankAccount ? (
                  <li>
                    <span>구매영수증 :</span>
                    <p>
                      <button className="mypage_purchase_receipt_btn">
                        구매영수증 보기
                      </button>
                    </p>
                  </li>
                ) : (
                  ""
                )}

                {odBankAccount ? (
                  <li>
                    <span>세금계산서 :</span>
                    <p>{ordernData.taxbill ? ordernData.taxbill.memo : ""}</p>
                  </li>
                ) : (
                  ""
                )}
                <li>
                  <span>구매주문번호 :</span>
                  <p>
                    {ordernData.od_purchase_order_no
                      ? ordernData.od_purchase_order_no
                      : "-"}
                  </p>
                </li>
              </ul>
              <ul className="mypage_order_detail_lists">
                <li>
                  <span>받는분 : </span>
                  <p>{ordernData.od_b_name}</p>
                </li>
                <li>
                  <span>연락처 :</span>
                  <p>{ordernData.od_b_hp}</p>
                </li>
                <li>
                  <span>배송지 :</span>
                  <p>
                    {ordernData.od_b_addr1}
                    {ordernData.od_b_addr2}
                  </p>
                </li>
              </ul>

              <div className="mypage_order_detail_back_btn">
                {" "}
                <a href="/en/mypage/home?path=Orders">Back to Order History </a>
              </div>
            </div>
          </div>
        </Box>
      </Box>
    </BaseLayout>
  );
}
