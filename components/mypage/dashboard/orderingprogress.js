import { useEffect, useState } from "react";
import { GetCookie } from "../../../provider/common";
const axios = require("axios").default;

function OrderingProgress() {
  // 전체 개수 조회
  const [orderStatus, setOrderStatus] = useState([]);

  useEffect(() => {
    getOrderStatus();
  }, []);

  const getOrderStatus = async () => {
    const URL = process.env.PANDA_API_URL + `/api/order/mypageDashboard`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${await GetCookie("token")}`,
      },
    });
    setOrderStatus(res.data.data);
  };

  return (
    <>
      <div>
        <h3>
          진행 중인 주문
          <span>최근 1년 내에 주문정보 입니다.</span>
        </h3>
        <div className="mypage_home_order_info">
          <ul>
            <li>
              <b>주문</b>
              <strong>
                {isNaN(Number(orderStatus.Order))
                  ? ""
                  : Number(orderStatus.Order).toLocaleString()}
              </strong>
              <i className="xi-arrow-right"></i>
              <i className="xi-arrow-down"></i>
            </li>
            <li>
              <b>발주</b>
              <strong>
                {isNaN(Number(orderStatus.PurchaseOrder))
                  ? ""
                  : Number(orderStatus.PurchaseOrder).toLocaleString()}
              </strong>
              <i className="xi-arrow-right"></i>
              <i className="xi-arrow-down"></i>
            </li>
            <li>
              <b>선적</b>
              <strong>
                {isNaN(Number(orderStatus.Shipping))
                  ? ""
                  : Number(orderStatus.Shipping).toLocaleString()}
              </strong>
              <i className="xi-arrow-right"></i>
              <i className="xi-arrow-down"></i>
            </li>
            <li>
              <b className="present">배송</b>
              <strong className="present">
                {isNaN(Number(orderStatus.Delivery))
                  ? ""
                  : Number(orderStatus.Delivery).toLocaleString()}
              </strong>
              <i className="xi-arrow-right"></i>
              <i className="xi-arrow-down"></i>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}

export default OrderingProgress;
