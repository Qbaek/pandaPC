import React, { useEffect, useState } from "react";
import { GetCookie } from "../../../provider/common";
import ProgressBarReact from "./progressbarReact";
const axios = require("axios").default;

function RecentOrder() {
  // 마이페이지 주문
  const [data, setData] = useState(null);

  useEffect(() => {
    // 가장 최신 내역 견적 내역 조회
    getLastOrderHistory();
  }, []);

  // 가장 최근 주문내역 데이터
  const getLastOrderHistory = async () => {
    const URL =
      process.env.PANDA_API_URL +
      `/api/order/mypageDashboardOrderList?page=1&offset=5&search=`;

    try {
      const res = await axios.get(URL, {
        headers: {
          Authorization: `Bearer ${await GetCookie("token")}`,
        },
      });
      setData(res.data.data.contents);
    } catch (e) {
      console.log("err " + e);
    }
  };

  return (
    <>
      <table className="mypage_home_order_recent">
        <thead>
          <tr>
            <th>주문정보</th>
            <th>상품명</th>
            <th>상품금액</th>
            <th>주문상태</th>
          </tr>
        </thead>
        <tbody>
          {data === null ? (
            <tr className="mypage_home_order_empty">
              <td colSpan={6}></td>
            </tr>
          ) : data.length > 0 ? (
            data.map((order, index) => (
              <React.Fragment key={index}>
                <tr>
                  <td colSpan={6}>
                    <ProgressBarReact order_status={order.od_status} />
                  </td>
                </tr>
                <tr>
                  <td className="mypage_home_personal">
                    <span>
                      <strong>주문번호</strong>
                      <a
                        href={"order_detail/" + order.od_id}
                        className="mypage_home_recent_od_number"
                      >
                        {order.od_id}
                      </a>
                    </span>
                    <span>
                      <strong>주문날짜</strong>
                      <b>{order.od_time}</b>
                    </span>
                    <span>
                      <strong>결제방법</strong>
                      <b>{order.od_settle_case}</b>
                    </span>
                  </td>
                  <td>
                    {order.carts.length > 0
                      ? order.carts.map((item, itemIndex) => (
                          <div key={itemIndex}>
                            <span>
                              <b>{item.it_name}</b>
                            </span>
                          </div>
                        ))
                      : ""}
                  </td>
                  <td>
                    {order.carts.length > 0
                      ? order.carts.map((item, itemIndex) => (
                          <div key={itemIndex}>
                            <span>
                              <b>{item.ct_price.toLocaleString()}</b>
                            </span>
                          </div>
                        ))
                      : ""}
                  </td>
                  <td>
                    {order.carts.length > 0
                      ? order.carts.map((item, itemIndex) => (
                          <div key={itemIndex}>
                            <span>
                              <b>{item.ct_status}</b>
                            </span>
                          </div>
                        ))
                      : ""}
                  </td>
                </tr>
              </React.Fragment>
            ))
          ) : (
            <tr className="mypage_home_order_empty">
              <td colSpan={6}>주문내역이 없습니다.</td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="mypage_order_mobile">
        {data === null ? (
          <div className="mypage_order_no_items">
            <p>주문내역이 없습니다.</p>
          </div>
        ) : data.length > 0 ? (
          data.map((e, i) => (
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
    </>
  );
}

export default RecentOrder;
