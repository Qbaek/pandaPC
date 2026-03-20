import { useEffect, useState } from "react";
import { GetCookie } from "../../../provider/common";
const axios = require("axios").default;

function RecentPoint() {
  // 마이페이지 포인트
  const [data_point, setData_point] = useState("");
  const [point_ex, setPoint_ex] = useState("");
  const [point_pay, setPoint_pay] = useState("");
  const [point_use, setPoint_use] = useState("");
  const [point_date, setPoint_date] = useState("");
  const [point_date_end, setPoint_date_end] = useState("");

  useEffect(() => {
    // 가장 최신 내역 포인트 조회
    getLatestPointData();
  }, []);

  // 가장 최근 포인트 내역
  // 포인트 데이터 불러오기
  const getLatestPointData = async () => {
    const URL = process.env.PANDA_API_URL + `/api/point?type=user`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${await GetCookie("token")}`,
      },
    });
    setData_point(res.data.total);
    if (res.data.total !== 0) {
      setPoint_ex(res.data.list[0].po_content);
      setPoint_pay(res.data.list[0].po_mb_point);
      setPoint_use(res.data.list[0].po_point);
      let point_date = res.data.list[0].po_datetime.split("T")[0];
      setPoint_date(point_date);
      setPoint_date_end(res.data.list[0].po_expire_date);
      // setPointSum(Number(res.data.point.available_point));
    }
  };
  return (
    <>
      <table className="mypage_home_order_recent">
        <thead>
          <tr>
            <th>날짜</th>
            <th>내용</th>
            <th>지급포인트</th>
            <th>사용포인트</th>
            <th>만료일</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            {data_point === "" ? (
              <td colSpan={5}></td>
            ) : data_point > 0 ? (
              <>
                <td>{point_date} </td>
                <td>{point_ex}</td>
                <td>{point_pay.toLocaleString()}</td>
                <td>{point_use.toLocaleString()}</td>
                <td>{point_date_end}</td>
              </>
            ) : (
              <td colSpan={5}>포인트 지급내역이 없습니다.</td>
            )}
          </tr>
        </tbody>
      </table>
      <div className="mypage_point_mobile">
        {data_point.length > 0 ? (
          data_point.map((point, index) => (
            <ul>
              <li key={index} className="mypage_point_items">
                <div className="point_items_date">
                  <span>날짜 :</span>
                  <p> {point.po_datetime.toLocaleString().split("T")[0]}</p>
                  {/* point 객체 접근 */}
                </div>
                <div className="point_items_content">
                  <span>내용 : </span>
                  <p> {point.po_content}</p>
                </div>
                <div className="point_items_receive">
                  <span>지급포인트 :</span>
                  <p>{point.po_mb_point.toLocaleString()}</p>
                </div>
                <div className="point_items_used">
                  <span>사용포인트 :</span>
                  <p>{point.po_use_point.toLocaleString()}</p>
                </div>
                <div className="point_items_due">
                  <span>민료일 :</span>
                  <p>{point.po_expire_date}</p>
                </div>
              </li>
            </ul>
          ))
        ) : (
          <div className="mypage_point_no_items">
            <p>포인트 지급 내역이 없습니다.</p>
          </div>
        )}
      </div>
    </>
  );
}

export default RecentPoint;
