import { Box } from "@chakra-ui/react";
import Pagination from "react-js-pagination";
import { GetCookie } from "../../provider/common";
import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
const axios = require("axios").default;

export function QnABoard() {
  // QnA 관련 함수
  const router = useRouter();
  const [QnaData, setQnaData] = useState(null);
  const [text, setText] = useState("");
  const [qnaPage, setQnaPage] = useState(1);
  const [qnaPerPage, setQnaPerPage] = useState(10);
  const [qnaTotal, setQnaTotal] = useState(1);

  useEffect(() => {
    getQnaData();
  }, [qnaPage]);

  const _handleSearch = async () => {
    const URL =
      process.env.MASTER_URL +
      `/api/v2/board?type=qa&page=${qnaPage}&search=${text}`;

    try {
      const res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${await GetCookie("token")}`,
        },
      });
      setQnaPerPage(res.data.meta.per_page);
      setQnaTotal(res.data.meta.total);
      setQnaData(res.data.data);
    } catch (e) {
      alert(e);
      return;
    }
  };

  const searchText = useCallback((e) => {
    setQnaPage(1);
    setText(e.target.value);
  });

  // 현재 페이지 나타내는 함수
  const handlePageChange = (page) => setQnaPage(page);

  // qna 리스트 불러오기
  const getQnaData = async () => {
    const URL =
      process.env.MASTER_URL +
      `/api/v2/board?type=qa&page=${qnaPage}&search=${text}`;
    try {
      const res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${await GetCookie("token")}`,
        },
      });
      setQnaPerPage(res.data.meta.per_page);
      setQnaTotal(res.data.meta.total);
      setQnaData(res.data.data);
    } catch (e) {
      alert(e);
      return;
    }
  };

  const pressQnAText = async (e) => {
    if (e.key === "Enter") {
      _handleSearch();
    }
  };

  return (
    <div className="center-body">
      <div className="mypage_order_search">
        <label>QnA 검색</label>
        <input
          placeholder="제목"
          onChange={searchText}
          onKeyPress={pressQnAText}
          value={text}
        ></input>
        <button onClick={() => _handleSearch()}>조회</button>
      </div>

      <div className="service_qna_btns">
        <a className="service_qna_write_btn" href="/board/board_write">
          문의하기
        </a>
      </div>

      <table className="board_qna_table">
        <colgroup>
          <col width="40%" />
          <col width="25%" />
          <col width="25%" />
        </colgroup>
        <thead className="service_qna_head">
          <tr>
            <th>제목</th>
            <th>작성일</th>
            <th>상태</th>
          </tr>
        </thead>

        <tbody className="service_qna_body">
          {QnaData && QnaData.length > 0 ? (
            QnaData.map((e) => (
              <>
                <tr key={e.wr_id}>
                  <td
                    style={{
                      paddingLeft: "2%",
                    }}
                  >
                    <span>
                      <a href={`/board/board_view?no=${e.wr_id}&type=qna`}>
                        {e.wr_subject}
                      </a>
                    </span>
                  </td>
                  <td>
                    <span>
                      {/* 시간은 뺴고, 작성일만 보여주기 위해 공백 기준 자름 */}
                      {e.wr_datetime.split(" ")[0]}
                    </span>
                  </td>

                  <td>
                    {Number(e.replied) > 0 ? (
                      <span className="clear">답변완료</span>
                    ) : (
                      <span>답변대기</span>
                    )}
                  </td>
                </tr>
              </>
            ))
          ) : QnaData && QnaData.length === 0 ? (
            <tr>
              <td style={{ textAlign: "center" }} colSpan={3}>
                문의한 내용이 없습니다
              </td>
            </tr>
          ) : (
            <></> // noticeData가 null일 때 빈 JSX 요소를 반환
          )}
        </tbody>
      </table>

      <div className="board_qna_mobile">
        {QnaData && QnaData.length > 0 ? (
          QnaData.map((e) => (
            <ul>
              <li key={e.wr_id} className="board_qna_items">
                <div className="qna_items_title">
                  <a href={`/board/board_view?no=${e.wr_id}&type=qna`}>
                    {e.wr_subject}
                  </a>
                </div>
                <div className="qna_items_btm">
                  <span className="qna_items_date">
                    {/* 시간은 뺴고, 작성일만 보여주기 위해 공백 기준 자름 */}
                    {e.wr_datetime.split(" ")[0]}
                  </span>

                  {Number(e.replied) > 0 ? (
                    <div className="qna_items_status clear">답변완료</div>
                  ) : (
                    <div className="qna_items_status">답변대기</div>
                  )}
                </div>
              </li>
            </ul>
          ))
        ) : QnaData && QnaData.length === 0 ? (
          <div className="board_qna_no_items">
            <p>문의한 내용이 없습니다</p>
          </div>
        ) : (
          <></> // noticeData가 null일 때 빈 JSX 요소를 반환
        )}
      </div>
      {QnaData && QnaData.length > 0 ? (
        <Pagination
          activePage={qnaPage}
          itemsCountPerPage={qnaPerPage}
          totalItemsCount={qnaTotal}
          pageRangeDisplayed={5}
          prevPageText={"‹"}
          nextPageText={"›"}
          onChange={handlePageChange}
        />
      ) : (
        ""
      )}
    </div>
  );
}
