/* eslint-disable @next/next/no-html-link-for-pages */
import { Box, Button } from "@chakra-ui/react";
import { GetCookie, SetCookie } from "../../../../provider/common";
import BaseLayout from "../../../../components/en/index_layout";
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { useRouter } from "next/router";
import { GetCartCnt, toXlsx, excelDown } from "../../../api/cart";

const axios = require("axios").default;

export default function MypageIndexDetail() {
  const router = useRouter();
  const { code } = router.query;
  const [ordernData, setOrdernData] = useState("");
  const [odBankAccount, setOdBankAccount] = useState("");
  const [odId, setOdId] = useState([]);
  const [items, setItems] = useState([]);
  const [reel, setReel] = useState("");
  const [title, setTitle] = useState("");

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
      alert("Invalid order number.");
      location.href = "/";
    }
  };

  const transferMenu = async (e) => {
    router.push(`/en/mypage/home?path=${e.target.value}`);
  };

  const statusMap = {
    입금: "Order",
    준비: "Order",
    진행: "Order",
    발주: "Processing",
    선적: "Shipped",
    재고: "Shipped",
    부분재고: "Shipped",
    배송: "Complete",
    부분배송: "Complete",
    직배송: "Complete",
    완료: "Complete",
    임시: "Temp",
    취소: "Canceld",
    오류: "Error",
  };

  // 주문 상태 영문 버전으로 변경
  const handleChangeOrderToEnglish = (statusKr) => {
    return statusMap[statusKr] || "";
  };

  return (
    <BaseLayout>
      <Box className="mypage mypage_en">
        <Box className="mypage_menu">
          <ul>
            <li className="mypage_menu_account_en">
              <button
                onClick={transferMenu}
                value="My Account"
                className={title === "My Account" ? "active" : ""}
              >
                My Account
              </button>
            </li>

            <li className="mypage_menu_order_en">
              <button onClick={transferMenu} value="Orders" className="active">
                Order History
              </button>
            </li>

            <li className="mypage_menu_address_en">
              <button
                onClick={transferMenu}
                value="Address"
                className={title === "Address" ? "active" : ""}
              >
                Address
              </button>
            </li>
          </ul>
        </Box>
        <Box
          className="mypage_content mypage_order_detail"
          style={{ maxWidth: "1100px" }}
        >
          <div>
            <h1>Review Order</h1>
            <div className="mypage_order_detail_table">
              <table>
                <tbody className="mypage_info_body">
                  <tr>
                    <th>Status</th>
                    <td>
                      <span>
                        {handleChangeOrderToEnglish(ordernData.od_status)}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <th>Order Info.</th>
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
                                  "You cannot get a transaction statement for a canceled order. "
                                )
                          }
                          // onClick={() => show_invoice(code)}
                        >
                          Transaction Statement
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
                              : alert(
                                  "You cannot get a quotation for a canceled order."
                                )
                          }
                        >
                          Quotation
                        </Button>
                        {ordernData.od_status !== "취소" ? (
                          <Button
                            className="order-detail-header-btns"
                            onClick={() => excelDown("order", odId)}
                          >
                            Excel Download
                          </Button>
                        ) : (
                          <Button
                            className="order-detail-header-btns"
                            onClick={() =>
                              alert(
                                "You cannot download a excel for a canceled order."
                              )
                            }
                          >
                            Excel Download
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
                            Card Sales Receipt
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
                    <th>Part Number</th>
                    <th>Supply Amount (excluding VAT)</th>
                    <th>Quantity</th>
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
                              {Number(item.ct_price).toLocaleString()}
                            </span>
                          </td>
                          <td>
                            <span> {Number(item.ct_qty).toLocaleString()}</span>
                          </td>
                        </tr>
                      ))
                    : ""}
                </tbody>
              </table>

              <table>
                <tbody className="mypage_info_body">
                  <tr>
                    <th>Payment (Estimated) Amount</th>
                    <td>
                      {ordernData.od_status == "취소" ? (
                        <span>
                          -{Number(ordernData.od_cancel_price).toLocaleString()}{" "}
                        </span>
                      ) : ordernData ? (
                        <span>
                          {(
                            Number(ordernData.od_receipt_price) +
                            Number(ordernData.od_misu)
                          ).toLocaleString()}{" "}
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
                    <th>Order Number</th>
                    <td>
                      <span>{ordernData.od_id}</span>
                    </td>
                  </tr>
                  <tr>
                    <th>Date</th>
                    <td>
                      <span>{ordernData.od_time}</span>
                    </td>
                  </tr>
                  {ordernData.imp_uid ? (
                    <tr>
                      <th>Authorization Number</th>
                      <td>
                        <span>{ordernData.imp_uid}</span>
                      </td>
                    </tr>
                  ) : (
                    ""
                  )}
                  <tr>
                    <th>Payment Method</th>
                    <td>
                      <span>T/T</span>
                    </td>
                  </tr>
                  <tr>
                    <th>Payment Amount</th>
                    <td>
                      <span>
                        {ordernData
                          ? `${Number(
                              ordernData.od_receipt_price
                            ).toLocaleString()} `
                          : ""}
                      </span>
                    </td>
                  </tr>
                  {odBankAccount ? (
                    <tr>
                      <th>Deposit Confirmation Amount</th>

                      <td>
                        <span>
                          {Number(ordernData.od_receipt_price).toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  ) : (
                    ""
                  )}
                  <>
                    {odBankAccount ? (
                      <>
                        <tr>
                          <th>Bank Name</th>
                          <td>
                            <span>{odBankAccount.bank_name}</span>
                          </td>
                        </tr>
                        <tr>
                          <th>Virtual Account</th>
                          <td>
                            <span>{odBankAccount.account}</span>
                          </td>
                        </tr>
                        <tr>
                          <th>Account Holder</th>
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
                      <th>Purchase Receipt</th>
                      <td>
                        <span>
                          <button className="order-deatil__recipt-view">
                            View Purchase Receipt
                          </button>
                        </span>
                      </td>
                    </tr>
                  ) : (
                    ""
                  )}
                  {odBankAccount ? (
                    <tr>
                      <th>Tax Invoice</th>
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
                    <th>Purchase Order Number</th>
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
                    <th>Recipient</th>
                    <td>
                      <span>{ordernData.od_b_name}</span>
                    </td>
                  </tr>
                  <tr>
                    <th>Phone Number</th>
                    <td>
                      <span>{ordernData.od_b_hp}</span>
                    </td>
                  </tr>
                  <tr>
                    <th>Shipping Address</th>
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
                <a href="/en/mypage/home?path=Orders">Back to Order History </a>
              </div>
            </div>
          </div>

          <div className="mypage_order_detail_mobile">
            <ul className="mypage_order_detail_lists">
              <li>
                <span>Status :</span>
                <p>{handleChangeOrderToEnglish(ordernData.od_status)}</p>
              </li>
              <li>
                <span>Order Info. :</span>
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
                        : alert(
                            "You cannot get a transaction statement for a canceled order. "
                          )
                    }
                    // onClick={() => show_invoice(code)}
                  >
                    Transaction Statement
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
                        : alert(
                            "You cannot get a quotation for a canceled order."
                          )
                    }
                  >
                    Quotation
                  </Button>
                  {ordernData.od_status !== "취소" ? (
                    <Button
                      className="order-detail-header-btns"
                      onClick={() => excelDown("order", odId)}
                    >
                      Excel Download
                    </Button>
                  ) : (
                    <Button
                      className="order-detail-header-btns"
                      onClick={() =>
                        alert(
                          "You cannot download a excel for a canceled order."
                        )
                      }
                    >
                      Excel Download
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
                      Card Sales Receipt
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
                        <span>Part Number :</span>
                        <p>{item.it_name}</p>
                      </li>
                      <li>
                        <span>Supply Amount (excluding VAT) :</span>
                        <p>{Number(item.ct_price).toLocaleString()}</p>
                      </li>
                      <li>
                        <span>Quantity :</span>
                        <p> {Number(item.ct_qty).toLocaleString()}</p>
                      </li>
                    </>
                  ))
                : ""}
            </ul>

            <ul className="mypage_order_detail_lists">
              <li>
                <span>Payment (Estimated) Amount :</span>
                <p>
                  {ordernData.od_status == "취소" ? (
                    <>-{Number(ordernData.od_cancel_price).toLocaleString()}</>
                  ) : ordernData ? (
                    <>
                      {(
                        Number(ordernData.od_receipt_price) +
                        Number(ordernData.od_misu)
                      ).toLocaleString()}{" "}
                    </>
                  ) : (
                    ""
                  )}
                </p>
              </li>
            </ul>

            <ul className="mypage_order_detail_lists">
              <li>
                <span>Order Number :</span>
                <p>{ordernData.od_id}</p>
              </li>
              <li>
                <span>Date :</span>
                <p>{ordernData.od_time}</p>
              </li>
              {ordernData.imp_uid ? (
                <li>
                  <span>Authorization Number :</span>
                  <p>{ordernData.imp_uid}</p>
                </li>
              ) : (
                ""
              )}
              <li>
                <span>Payment Method :</span>
                <p>T/T</p>
              </li>

              <li>
                <span>Payment Amount :</span>
                <p>
                  {ordernData
                    ? `${Number(ordernData.od_receipt_price).toLocaleString()} `
                    : ""}
                </p>
              </li>

              {odBankAccount ? (
                <li>
                  <span>Deposit Confirmation Amount :</span>

                  <p>{Number(ordernData.od_receipt_price).toLocaleString()}</p>
                </li>
              ) : (
                ""
              )}

              {odBankAccount ? (
                <>
                  <li>
                    <span>Bank Name :</span>
                    <p>{odBankAccount.bank_name}</p>
                  </li>
                  <li>
                    <span>Virtual Account :</span>
                    <p>{odBankAccount.account}</p>
                  </li>
                  <li>
                    <span>Account Holder :</span>
                    <p>{odBankAccount.holder}</p>
                  </li>
                </>
              ) : (
                ""
              )}

              {odBankAccount ? (
                <li>
                  <span>Purchase Receipt :</span>
                  <p>
                    <button className="mypage_purchase_receipt_btn">
                      View Purchase Receipt
                    </button>
                  </p>
                </li>
              ) : (
                ""
              )}

              {odBankAccount ? (
                <li>
                  <span>Tax Invoice :</span>
                  <p>{ordernData.taxbill ? ordernData.taxbill.memo : ""}</p>
                </li>
              ) : (
                ""
              )}
              <li>
                <span>Purchase Order Number :</span>
                <p>
                  {ordernData.od_purchase_order_no
                    ? ordernData.od_purchase_order_no
                    : "-"}
                </p>
              </li>
            </ul>
            <ul className="mypage_order_detail_lists">
              <li>
                <span>Recipient : </span>
                <p>{ordernData.od_b_name}</p>
              </li>
              <li>
                <span>Phone Number :</span>
                <p>{ordernData.od_b_hp}</p>
              </li>
              <li>
                <span>Shipping Address :</span>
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
        </Box>
      </Box>
    </BaseLayout>
  );
}
