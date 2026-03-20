import { useEffect, useState } from "react";
import { GetCookie } from "../../../provider/common";
const axios = require("axios").default;

function RecentCoupon() {
  // 마이페이지 쿠폰
  const [data_coupon, setData_coupon] = useState("");
  const [coupon_name, setCoupon_name] = useState("");
  const [coupon_price, setCoupon_price] = useState("");
  const [coupon_least, setCoupon_least] = useState("");
  const [coupon_expire, setCoupon_expire] = useState("");

  useEffect(() => {
    // 가장 최신 내역 견적 내역 조회
    getLatestCouponData();
  }, []);

  // 가장 최근 쿠폰내역
  // 쿠폰 데이터 불러오기
  const getLatestCouponData = async () => {
    const URL = process.env.PANDA_API_URL + `/api/coupon?type=user_available`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${await GetCookie("token")}`,
      },
    });
    setData_coupon(res.data.total);
    // 쿠폰이 없는 경우 예외 처리
    if (res.data.total !== 0) {
      setCoupon_name(res.data.list[0].cp_subject);
      setCoupon_price(res.data.list[0].cp_price);
      setCoupon_least(res.data.list[0].cp_minimum);
      setCoupon_expire(res.data.list[0].cp_end);
    }
  };

  return (
    <>
      <table className="mypage_home_order_recent">
        <thead>
          <tr>
            <th>쿠폰명</th>
            <th>할인금액</th>
            <th>최소구매금액</th>
            <th>만료일</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            {data_coupon === "" ? (
              <td colSpan={4}></td>
            ) : data_coupon > 0 ? (
              <>
                <td>{coupon_name} </td>
                <td>{coupon_price.toLocaleString()}원</td>
                <td>{coupon_least.toLocaleString()}원 </td>
                <td>{coupon_expire}</td>
              </>
            ) : (
              <td colSpan={4}>쿠폰 지급내역이 없습니다.</td>
            )}
          </tr>
        </tbody>
      </table>
      <div className="mypage_coupon_available_mobile">
        {data_coupon === "" ? (
          <div className="mypage_coupon_available_no_items">
            <p>사용 가능한 쿠폰이 없습니다.</p>
          </div>
        ) : data_coupon.length > 0 ? (
          data_coupon.map((coupon, index) => (
            <ul>
              <li key={index} className="mypage_coupon_items_available">
                <div className="coupon_items_img">
                  <span>
                    <img
                      width="50%"
                      height="auto"
                      src="https://dkflthf123.cdn-nhncommerce.com/admin/gd_share/img/coupon.png"
                    />
                    {coupon.cp_subject}
                  </span>
                </div>
                {/* 0은 원단위 할인 1은 % 할인 */}
                <div className="coupon_items_benefit">
                  <span>혜택 :</span>
                  {coupon.cp_type === 0 ? (
                    <p>{coupon.cp_price.toLocaleString()}원 할인</p>
                  ) : (
                    <p>{coupon.cp_price}% 할인</p>
                  )}
                </div>

                <div className="coupon_items_minimum">
                  <span>최소구매금액 :</span>
                  {coupon.cp_minimum === 0 ? (
                    <p>없음</p>
                  ) : (
                    <p>{coupon.cp_minimum.toLocaleString()}원 이상 구매시</p>
                  )}
                </div>

                <div className="coupon_items_expired">
                  <span>유효기간 :</span>
                  <p>{coupon.cp_end}</p>
                </div>

                <div className="coupon_items_date">
                  <span>발급일 :</span>
                  <p>{coupon.cp_datetime.toLocaleString().split("T")[0]}</p>
                </div>
              </li>
            </ul>
          ))
        ) : (
          <div className="mypage_coupon_available_no_items">
            <p>사용 가능한 쿠폰이 없습니다.</p>
          </div>
        )}
      </div>
    </>
  );
}

export default RecentCoupon;
