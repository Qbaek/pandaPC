import React, { useState, useEffect, useCallback } from "react";
import { GetCookie } from "../../provider/common";
import Pagination from "react-js-pagination";
const axios = require("axios").default;
import ProgressBarReact from "../mypage/dashboard/progressbarReact";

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

  return (
    <>
      <div className="mypage_order_search">
        {" "}
        <label>주문번호/상품명</label>
        <input
          placeholder="주문번호, 상품명, 구매주문번호"
          onChange={searchText}
          value={text}
          onKeyPress={pressEnterOrder}
        />
        <button onClick={_handleSearch}>조회</button>
      </div>
      <table className="mypage_order_table">
        <thead className="mypage_order_head">
          <tr>
            <th>주문정보</th>
            <th>상품명</th>
            <th>상품금액</th>
            <th>주문상태</th>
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
                    <span className="mypage_order_front">주문번호</span>{" "}
                    <a href={`/mypage/order_detail/${e.od_id}`}>{e.od_id}</a>
                  </div>
                  <div className="mypage_order_body_front">
                    {" "}
                    <span className="mypage_order_front">주문날짜</span>{" "}
                    <p>{e.od_time}</p>
                  </div>
                  <div className="mypage_order_body_front">
                    <span className="mypage_order_front">결제방법</span>{" "}
                    <p>{e.od_settle_case}</p>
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
                      <span>{cart.ct_status}</span>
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
                주문내역이 없습니다.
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
                    <span>주문번호 :</span>
                    <a href={`/mypage/order_detail/${e.od_id}`}>{e.od_id}</a>
                  </div>
                  <div className="order_items_date">
                    <span>주문날짜 :</span> <p>{e.od_time}</p>
                  </div>
                  <div className="order_items_pay">
                    <span>결제방법 :</span>
                    <p>{e.od_settle_case}</p>
                  </div>
                </div>

                <div className="order_items_name">
                  {e.carts.map((cart, j) => (
                    <React.Fragment key={j}>
                      <span>상품명 : </span>
                      <p>{cart.it_name}</p>
                    </React.Fragment>
                  ))}
                </div>

                <div className="order_items_price">
                  {e.carts.map((cart, j) => (
                    <React.Fragment key={j}>
                      <span>상품금액 :</span>
                      <p>{cart.ct_price.toLocaleString()}</p>
                    </React.Fragment>
                  ))}
                </div>
                <div className="order_items_status">
                  {e.carts.map((cart, j) => (
                    <React.Fragment key={j}>
                      <span>주문상태</span>
                      <p>{cart.ct_status}</p>
                    </React.Fragment>
                  ))}
                </div>
              </li>
            </ul>
          ))
        ) : (
          <div className="mypage_order_no_items">
            <p>주문내역이 없습니다.</p>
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
