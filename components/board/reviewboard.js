import { Box } from "@chakra-ui/react";
import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import Pagination from "react-js-pagination";
import { useRouter } from "next/router";

const axios = require("axios").default;

export function ReviewBoard() {
  const [reviewPerPage, setReviewPerPage] = useState(10);
  const [reviewTotal, setReviewTotal] = useState("");
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewData, setReviewData] = useState("");
  const router = useRouter();

  useEffect(() => {
    // 구매후기 데이터
    getReviewData();
  }, [reviewPage]);

  // 구매후기
  // 구매후기 대이터 조회
  const getReviewData = async () => {
    const URL = process.env.MASTER_URL + `/api/data/review?page=${reviewPage}`;
    const res = await axios.get(URL);
    setReviewPerPage(res.data.perPage);
    setReviewTotal(res.data.total);
    setReviewData(res.data.data);
  };

  // 구매후기 페이지 이동
  const handleReviewPageChange = (reviewPage) => {
    router.push(`?page=${reviewPage}&total=${reviewTotal}`);
    setReviewPage(reviewPage);
  };

  //구매후기
  //구매후기 별표 추가
  const showStars = (e) => {
    const result = [];
    for (let i = 0; i < e.is_score; i++) {
      result.push(
        <FontAwesomeIcon
          key={i}
          icon={faStar}
          fontSize="5px!important"
          size="xs"
          color="red"
        />
      );
    }
    return result;
  };

  return (
    <Box>
      <div>
        <table className="board_review_table">
          <thead className="service_qna_head">
            <tr>
              <th style={{ width: "7%" }}>번호</th>
              <th style={{ width: "15%" }}>품목</th>
              <th style={{ width: "10%" }}>등록자</th>
              <th style={{ width: "53%" }}>제목</th>
              <th style={{ width: "10%" }}>등록일</th>
            </tr>
          </thead>
          <tbody className="service_notice_body">
            {reviewData.length > 0 ? (
              reviewData.map((e, i) => (
                <tr key={i}>
                  <td>
                    <span>{e.is_id}</span>
                  </td>
                  <td>
                    <a
                      className="service_review_item_link"
                      href={
                        e.item !== null
                          ? `/search/lists?keyword=${encodeURIComponent(
                              e.item.it_name
                            )}`
                          : ""
                      }
                    >
                      {e.item !== null ? `${e.item.it_name}` : ""}
                    </a>
                    <br />
                    {showStars(e)}
                  </td>
                  <td>
                    <span>{e.mb_id}</span>
                  </td>
                  <td>
                    <span>{e.is_subject}</span>
                  </td>
                  <td>
                    <span> {e.is_time.substr(0, 10)}</span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5}>등록된 구매후기가 없습니다.</td>
              </tr>
            )}
          </tbody>
        </table>
        <div className="board_review_mobile">
          {reviewData.length > 0 ? (
            reviewData.map((e, i) => (
              <ul>
                <li key={i} className="board_review_items">
                  <div className="review_items_number">
                    <span>{e.is_id}</span>
                  </div>
                  <div className="board_review_product">
                    <a
                      className="service_review_item_link"
                      href={
                        e.item !== null
                          ? `/search/lists?keyword=${encodeURIComponent(
                              e.item.it_name
                            )}`
                          : ""
                      }
                    >
                      {e.item !== null ? `${e.item.it_name}` : ""}
                    </a>
                    <br />
                    {showStars(e)}
                  </div>

                  <div className="board_review_content">
                    <span>{e.is_subject}</span>
                  </div>

                  <div className="board_review_btm">
                    <div className="board_review_reviewer">
                      <span>{e.mb_id}</span>
                    </div>
                    <div className="board_review_date">
                      <span> {e.is_time.substr(0, 10)}</span>
                    </div>
                  </div>
                </li>
              </ul>
            ))
          ) : (
            <div className="board_review_no_items">
              <p>등록된 구매후기가 없습니다.</p>
            </div>
          )}
        </div>
        {reviewData.length > 0 ? (
          <Pagination
            activePage={reviewPage}
            itemsCountPerPage={reviewPerPage}
            totalItemsCount={reviewTotal}
            pageRangeDisplayed={5}
            prevPageText={"‹"}
            nextPageText={"›"}
            onChange={handleReviewPageChange}
          />
        ) : (
          ""
        )}
      </div>
    </Box>
  );
}
