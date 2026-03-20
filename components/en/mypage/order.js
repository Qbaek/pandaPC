import React, { useState, useEffect, useCallback } from "react";
import { GetCookie } from "../../../provider/common";
import Pagination from "react-js-pagination";
const axios = require("axios").default;
import ProgressBarReact from "../../en/mypage/dashboard/progressbarReact";

function Order() {
  // 주문내역
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [total, setTotal] = useState("");
  const [orderData, setOrderData] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    // 가장 최신 내역 견적 내역 조회
    getOrderData();
  }, [page]);

  // 주문내역 리스트
  const getOrderData = async () => {
    try {
      if (text) {
        const URL =
          process.env.PANDA_API_URL +
          `/api/order/mypageDashboardOrderList?page=${page}&offset=${perPage}&search=${text}`;

        const res = await axios.get(URL, {
          headers: {
            Authorization: `Bearer ${await GetCookie("token")}`,
          },
        });
        setTotal(res.data.data.pagination.totalCount);
        setOrderData(res.data.data.contents);
      } else {
        const URL =
          process.env.PANDA_API_URL +
          `/api/order/mypageDashboardOrderList?page=${page}&offset=${perPage}&search=${text}`;

        const res = await axios.get(URL, {
          headers: {
            Authorization: `Bearer ${await GetCookie("token")}`,
          },
        });
        setTotal(res.data.data.pagination.totalCount);
        setOrderData(res.data.data.contents);
      }
    } catch (e) {
      console.log("err " + e);
    }
  };

  // 주문번호 검색
  const _handleSearch = async () => {
    getOrderData();
  };

  const searchText = useCallback((e) => {
    setPage(1);
    setText(e.target.value);
  });

  const pressEnterOrder = async (e) => {
    if (e.key === "Enter") {
      _handleSearch();
    }
  };

  const handlePageChange = (page) => {
    setPage(page);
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
    <>
      <div className="mypage_order_search">
        {" "}
        <label>Order Number/Part Number/label</label>
        <input
          placeholder="Order Number, Part Number"
          onChange={searchText}
          value={text}
          onKeyPress={pressEnterOrder}
        />
        <button onClick={_handleSearch}>Search</button>
      </div>
      <table className="mypage_order_table">
        <thead className="mypage_order_head">
          <tr>
            <th>Order Information </th>
            <th>Part Number</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>

        {orderData.length > 0 ? (
          orderData.map((e, i) => (
            <tbody className="mypage_order_body" key={i}>
              <tr>
                <td colSpan={4}>
                  <ProgressBarReact order_status={e.od_status} />
                </td>
              </tr>
              <tr>
                <td>
                  <div className="mypage_order_body_front">
                    <span className="mypage_order_front">Order Number</span>{" "}
                    <a href={`/en/mypage/detail/${e.od_id}`}>{e.od_id}</a>
                  </div>
                  <div className="mypage_order_body_front">
                    {" "}
                    <span className="mypage_order_front">Date</span>{" "}
                    <p>{e.od_time}</p>
                  </div>
                  <div className="mypage_order_body_front">
                    {" "}
                    <span className="mypage_order_front">Status</span>{" "}
                    <p>{handleChangeOrderToEnglish(e.od_status)}</p>
                  </div>
                  <div className="mypage_order_body_front">
                    {" "}
                    <span className="mypage_order_front">Order Price</span>{" "}
                    <p>{e.od_receipt_price.toLocaleString()}</p>
                  </div>
                </td>

                <td>
                  {e.carts.map((cart, j) => (
                    <React.Fragment key={j}>
                      <span>{cart.it_name}</span>
                    </React.Fragment>
                  ))}
                </td>

                <td>
                  {e.carts.map((cart, j) => (
                    <React.Fragment key={j}>
                      <span>{cart.ct_price.toLocaleString()}</span>
                    </React.Fragment>
                  ))}
                </td>
                <td>
                  {e.carts.map((cart, j) => (
                    <React.Fragment key={j}>
                      <span>{handleChangeOrderToEnglish(cart.ct_status)}</span>
                    </React.Fragment>
                  ))}
                </td>
              </tr>
            </tbody>
          ))
        ) : (
          <tbody>
            <tr>
              <td style={{ textAlign: "center" }} colSpan={5}>
                No orders found.
              </td>
            </tr>
          </tbody>
        )}
      </table>

      <div className="mypage_order_mobile">
        {orderData.length > 0 ? (
          orderData.map((e, i) => (
            <ul className="mypage_order_body" key={i}>
              <li className="mypage_order_items">
                <ProgressBarReact order_status={e.od_status} />

                <div className="order_items_names">
                  <div className="order_items_number">
                    <span>Order Information :</span>
                    <a href={`/en/mypage/detail/${e.od_id}`}>{e.od_id}</a>
                  </div>
                  <div className="order_items_date">
                    <span>Date :</span> <p>{e.od_time}</p>
                  </div>
                  <div className="order_items_pay">
                    <span>Order Price :</span>
                    <p>{e.od_receipt_price.toLocaleString()}</p>
                  </div>
                </div>

                <div className="order_items_name">
                  {e.carts.map((cart, j) => (
                    <React.Fragment key={j}>
                      <span>Part Number : </span>
                      <p>{cart.it_name}</p>
                    </React.Fragment>
                  ))}
                </div>

                <div className="order_items_price">
                  {e.carts.map((cart, j) => (
                    <React.Fragment key={j}>
                      <span>Amount :</span>
                      <p>{cart.ct_price.toLocaleString()}</p>
                    </React.Fragment>
                  ))}
                </div>
                <div className="order_items_status">
                  {e.carts.map((cart, j) => (
                    <React.Fragment key={j}>
                      <span>Status</span>
                      <p>{handleChangeOrderToEnglish(e.od_status)}</p>{" "}
                    </React.Fragment>
                  ))}
                </div>
              </li>
            </ul>
          ))
        ) : (
          <div className="mypage_order_no_items">
            <p> No orders found.</p>
          </div>
        )}
      </div>
      {orderData.length > 0 ? (
        <Pagination
          activePage={page}
          itemsCountPerPage={perPage}
          totalItemsCount={total}
          prevPageText={"‹"}
          nextPageText={"›"}
          onChange={handlePageChange}
        />
      ) : (
        ""
      )}
    </>
  );
}

export default Order;
