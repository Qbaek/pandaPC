import { useEffect, useState } from "react";
import { getEstimateData } from "../../../pages/api/estimate";
const axios = require("axios").default;

function RecentQuote() {
  // 마이페이지 견적
  const [data_quote, setData_quote] = useState("");
  const [es_name, setEs_name] = useState("");
  const [es_count, setEs_count] = useState("");
  const [es_number, setEs_number] = useState("");
  const [es_date, setEs_date] = useState("");
  const [es_status, setEs_status] = useState("");

  const [page, setPage] = useState(1);

  useEffect(() => {
    // 가장 최신 내역 견적 내역 조회
    getLatestEstimate();
  }, []);

  // 가장 최근 최신 견적내역 데이터
  const getLatestEstimate = async () => {
    try {
      const res = await getEstimateData(page);
      const quoted_date = res.data[0].reg_date.split("T")[0];
      setEs_name(res.data[0].es_name);
      setEs_count(res.data[0].es_cnt);
      setEs_number(res.data[0].orderCount);
      setEs_date(quoted_date);
      setData_quote(res.data);
      // 견적완료 및 견적대기 상태 체크
      if (res.data[0].alarm_flag === "Y") {
        setEs_status("견적완료");
      } else if (res.data[0].alarm_flag === "N") {
        setEs_status("견적대기");
      }
    } catch (e) {
      console.log("err " + e);
    }
  };

  return (
    <>
      <table className="mypage_home_order_recent">
        <thead>
          <tr>
            <th>견적서명</th>
            <th>견적요청 부품수</th>
            <th>주문가능 부품수</th>
            <th>견적등록일시</th>
            <th>견적진행여부</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            {data_quote === "" ? (
              <td colSpan={5}></td>
            ) : data_quote.length > 0 ? (
              <>
                <td>{es_name}</td>
                <td>{es_count}</td>
                <td>{es_number}</td>
                <td>{es_date}</td>
                <td>{es_status}</td>
              </>
            ) : (
              <td colSpan={5}>견적내역이 없습니다.</td>
            )}
          </tr>
        </tbody>
      </table>
      <div className="mypage_home_quote_recent_mobile">
        {data_quote === "" ? (
          <div className="mypage_quote_no_items">
            <p></p>
          </div>
        ) : data_quote.length > 0 ? (
          <ul>
            <li className="mypage_quote_items">
              <div className="quote_items_name">
                <span>견적서명 :</span>
                <p>{es_name}</p>
              </div>
              <div className="quote_items_part_request">
                <span>견적요청 부품수 :</span>
                <p>{es_count}</p>
              </div>
              <div className="quote_items_part_order">
                <span>주문가능 부품수 :</span>
                <p>{es_number}</p>
              </div>
              <div className="quote_items_date">
                <span>견적등록일시 :</span>
                <p> {es_date}</p>
              </div>
              <div className="quote_items_status">
                <span>견적진행여부 :</span>
                <p>{es_status}</p>
              </div>
            </li>
          </ul>
        ) : (
          <div className="mypage_quote_no_items">
            <p>견적내역이 없습니다.</p>
          </div>
        )}
      </div>
    </>
  );
}

export default RecentQuote;
