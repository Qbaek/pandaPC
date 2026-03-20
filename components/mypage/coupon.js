import React, { useState, useEffect, useCallback } from "react";
import { GetCookie } from "../../provider/common";
import Pagination from "react-js-pagination";
const axios = require("axios").default;

function Coupon() {
  // 쿠폰 사용
  const [moneyName, setMoneyName] = useState("사용가능");

  // 쿠폰 미사용
  const [couponPage, setCouponPage] = useState(1);
  const [couponTotal, setCouponTotal] = useState("");
  const [couponPerPage, setCouponPerPage] = useState(5);
  const [couponData, setCouponData] = useState([]);
  // 쿠폰 사용
  const [couponUsedData, setCouponUsedData] = useState([]);

  useEffect(() => {
    // 미 사용 쿠폰 조회
    getAvailableCouponData();
    // 사용완료 쿠폰 조회
    getUsedCouponData();
  }, [couponPage]);

  const getUsedCouponData = async () => {
    const URL =
      process.env.PANDA_API_URL +
      `/api/coupon?type=user_used&page=${couponPage}&offset=${couponPerPage}`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${await GetCookie("token")}`,
      },
    });
    setCouponUsedData(res.data.list);
  };
  const getAvailableCouponData = async () => {
    const URL = process.env.PANDA_API_URL + `/api/coupon?type=user_available`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${await GetCookie("token")}`,
      },
    });
    // 쿠폰이 없는 경우 예외 처리
    if (res.data.total !== 0) {
      // 사용가능 쿠폰 리스트에 data 붙이기
      setCouponData(res.data.list);
      setCouponTotal(res.data.length);
    }
  };

  const changeMoney = async (e) => {
    setMoneyName(e.target.value);
  };

  const handleCouponPage = async (couponPage) => {
    router.push(`?page=${couponPage}&total=${couponTotal}`);
    setCouponPage(couponPage);
  };

  return (
    <>
      <div className="mypage_coupon_menu">
        <ul>
          <li>
            {moneyName === "사용가능" ? (
              <button className="active" value="사용가능" onClick={changeMoney}>
                사용가능
              </button>
            ) : (
              <button onClick={changeMoney} value="사용가능">
                사용가능
              </button>
            )}
          </li>
          <li>
            {moneyName === "사용불가" ? (
              <button className="active" onClick={changeMoney} value="사용불가">
                사용불가
              </button>
            ) : (
              <button onClick={changeMoney} value="사용불가">
                사용불가
              </button>
            )}{" "}
          </li>
        </ul>
      </div>
      {moneyName === "사용가능" ? (
        <>
          <table className="mypage_coupon_table_available">
            <thead className="mypage_coupon_head">
              <tr>
                <th>쿠폰명</th>
                <th>혜택</th>
                <th>최소구매금액</th>
                <th>유효기간</th>
                <th>발급일</th>
              </tr>
            </thead>

            <tbody className="mypage_coupon_body">
              {couponData.length > 0 ? (
                couponData.map((coupon, index) => (
                  <tr key={index}>
                    <td>
                      <span>
                        <img
                          width="50%"
                          height="auto"
                          src="https://dkflthf123.cdn-nhncommerce.com/admin/gd_share/img/coupon.png"
                        />
                        {coupon.cp_subject}
                      </span>
                    </td>
                    {/* 0은 원단위 할인 1은 % 할인 */}
                    {coupon.cp_type === 0 ? (
                      <td>{coupon.cp_price.toLocaleString()}원 할인</td>
                    ) : (
                      <td>{coupon.cp_price}% 할인</td>
                    )}

                    {coupon.cp_minimum === 0 ? (
                      <td>없음</td>
                    ) : (
                      <td>
                        {coupon.cp_minimum.toLocaleString()}원 이상 구매시
                      </td>
                    )}
                    <td>
                      <span>{coupon.cp_end}</span>
                    </td>
                    <td>
                      <span>
                        {coupon.cp_datetime.toLocaleString().split("T")[0]}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5}>사용 가능한 쿠폰이 없습니다.</td>
                </tr>
              )}
            </tbody>
          </table>
          <div className="mypage_coupon_available_mobile">
            {couponData.length > 0 ? (
              couponData.map((coupon, index) => (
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
                        <p>
                          {coupon.cp_minimum.toLocaleString()}원 이상 구매시
                        </p>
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
      ) : moneyName === "사용불가" ? (
        <>
          <table className="mypage_coupon_table_used">
            <thead className="mypage_coupon_head">
              <tr>
                <th>쿠폰명</th>
                <th>혜택</th>
                <th>최소구매금액</th>
                <th>유효기간</th>
                <th>발급일</th>
              </tr>
            </thead>
            <tbody className="mypage_coupon_body body_empty">
              {couponUsedData.length > 0 ? (
                couponUsedData.map((coupon, index) => (
                  <tr key={index}>
                    <td>
                      <span>
                        <img
                          width="50%"
                          height="auto"
                          src="https://dkflthf123.cdn-nhncommerce.com/admin/gd_share/img/coupon.png"
                        />
                        {coupon.cp_subject}
                      </span>
                    </td>
                    {/* 0은 원단위 할인 1은 % 할인 */}
                    {coupon.cp_type === 0 ? (
                      <td>{coupon.cp_price.toLocaleString()}원 할인</td>
                    ) : (
                      <td>{coupon.cp_price}% 할인</td>
                    )}
                    {coupon.cp_minimum === 0 ? (
                      <td>없음</td>
                    ) : (
                      <td>
                        {coupon.cp_minimum.toLocaleString()}원 이상 구매시
                      </td>
                    )}
                    <td>
                      <span>{coupon.cp_end}</span>
                    </td>
                    <td>
                      <span>
                        {coupon.cp_datetime.toLocaleString().split("T")[0]}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5}>사용 불가 쿠폰이 없습니다.</td>
                </tr>
              )}
            </tbody>
          </table>
          <div className="mypage_coupon_used_mobile">
            {couponUsedData.length > 0 ? (
              couponUsedData.map((coupon, index) => (
                <ul>
                  <li key={index} className="mypage_coupon_items_available">
                    <div className="coupon_items_img">
                      <span>
                        <img
                          width="60px"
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
                        <p>
                          {coupon.cp_minimum.toLocaleString()}원 이상 구매시
                        </p>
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
              <div className="mypage_coupon_used_no_items">
                <p>사용 가능한 쿠폰이 없습니다.</p>
              </div>
            )}
          </div>
        </>
      ) : (
        ""
      )}
    </>
  );
}

export default Coupon;
