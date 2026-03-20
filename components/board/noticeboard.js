/* eslint-disable @next/next/no-html-link-for-pages */
import { Box } from "@chakra-ui/react";
import { useEffect, useState, useCallback } from "react";
import { GetCookie } from "../../provider/common";
import { getUserInfo } from "../../provider/auth";
const axios = require("axios").default;
import Pagination from "react-js-pagination";

export function NoticeBoard() {
  const [noticePage, setNoticePage] = useState(1);
  const [noticePerPage, setNoticePerPage] = useState("");
  const [noticeTotal, setNoticeTotal] = useState("");
  const [noticeData, setNoticeData] = useState(null);
  const [level, setLevel] = useState("");
  const [loadingShow, setLoadingShow] = useState(true);
  const [noticeText, setNoticeText] = useState("");

  useEffect(() => {
    // 공지사항 데이터
    getNoticeData();
  }, [noticePage]);

  // 공지사항
  // 공지사항 데이터 연결
  const getNoticeData = async () => {
    const URL =
      process.env.MASTER_URL +
      `/api/v2/board?type=notice&page=${noticePage}&search=${noticeText}`;
    const res = await axios.get(URL);
    setNoticeData(res.data.data);
    setNoticePerPage(res.data.meta.per_page);
    setNoticeTotal(res.data.meta.total);

    // 관리자 인지 체크
    const user = await getUserInfo();
    setLevel(user.mb_level);
    setLoadingShow(false);
  };

  // 검색
  const searchNoticeText = useCallback((e) => {
    setNoticePage(1);
    setNoticeText(e.target.value);
  });

  // 현재 페이지 나타내는 함수
  const handleNoticePage = (noticePage) => {
    setNoticePage(noticePage);
  };

  const pressNoticeText = async (e) => {
    if (e.key === "Enter") {
      _handleNoticeSearch();
    }
  };

  const _handleNoticeSearch = async () => {
    const URL =
      process.env.MASTER_URL +
      `/api/v2/board?type=notice&page=${noticePage}&search=${noticeText}`;
    try {
      const res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
          Authorization: "Bearer " + (await GetCookie("token")),
        },
      });
      setNoticeData(res.data.data);
      setNoticePerPage(res.data.meta.per_page);
      setNoticeTotal(res.data.meta.total);
    } catch (e) {
      alert("검색 실패");
    }
  };
  return (
    <>
      <div className="mypage_order_search">
        <label>공지사항 검색</label>
        <input
          placeholder="제목명"
          value={noticeText}
          onChange={searchNoticeText}
          onKeyPress={pressNoticeText}
        ></input>
        <button onClick={_handleNoticeSearch}>조회</button>
      </div>
      <div className="service_qna_btns">
        {" "}
        <a
          className="service_qna_write_btn"
          href="/board/board_write?type=notice"
        >
          공지사항 작성
        </a>
      </div>

      <table className="board_notice_table">
        <thead className="service_qna_head">
          <tr>
            <th style={{ width: "20%" }}>번호</th>
            <th style={{ width: "60%" }}>제목</th>
            <th style={{ width: "20%" }}>작성일</th>
          </tr>
        </thead>

        {noticeData && noticeData.length > 0 ? (
          noticeData.map((e, i) => (
            <tbody className="service_notice_body" key={i}>
              <tr>
                <td>
                  <span>{e.wr_num ? String(e.wr_num).slice(1) : ""}</span>
                </td>
                <td>
                  <a href={`/board/board_view?no=${e.wr_id}&type=notice`}>
                    {e.wr_subject}
                  </a>
                </td>
                <td>
                  <span>{e.wr_datetime.slice(0, 10)}</span>
                </td>
              </tr>
            </tbody>
          ))
        ) : noticeData && noticeData.length === 0 ? (
          <tbody>
            <tr>
              <td colSpan={3} style={{ textAlign: "center" }}>
                등록된 공지사항이 없습니다.
              </td>
            </tr>
          </tbody>
        ) : (
          <></> // noticeData가 null일 때 빈 JSX 요소를 반환
        )}
      </table>
      <div className="board_notice_mobile">
        {noticeData && noticeData.length > 0 ? (
          noticeData.map((e, i) => (
            <ul>
              <li className="board_notice_items" key={i}>
                <div className="notice_items_number">
                  <span>{e.wr_num ? String(e.wr_num).slice(1) : ""}</span>
                </div>
                <div className="notice_items_title">
                  <a href={`/board/board_view?no=${e.wr_id}&type=notice`}>
                    {e.wr_subject}
                  </a>
                </div>
                <div className="notice_items_date">
                  <span>{e.wr_datetime.slice(0, 10)}</span>
                </div>
              </li>
            </ul>
          ))
        ) : noticeData && noticeData.length === 0 ? (
          <div className="board_notice_no_items">
            <p>등록된 공지사항이 없습니다.</p>
          </div>
        ) : (
          <></> // noticeData가 null일 때 빈 JSX 요소를 반환
        )}
      </div>
      {noticeData && noticeData.length > 0 ? (
        <Pagination
          activePage={noticePage}
          itemsCountPerPage={noticePerPage}
          totalItemsCount={noticeTotal}
          pageRangeDisplayed={5}
          prevPageText={"‹"}
          nextPageText={"›"}
          onChange={handleNoticePage}
        />
      ) : (
        ""
      )}
    </>
  );
}
