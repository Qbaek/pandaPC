/* eslint-disable @next/next/no-html-link-for-pages */
import { Box } from "@chakra-ui/react";
import BaseLayout from "../../components/base_layout";
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { useRouter } from "next/router";
import { NoticeBoard } from "../../components/board/noticeboard";
import { ServiceBoard } from "../../components/board/serviceboard";
import { PrivacyBoard } from "../../components/board/privacyboard";
import { ReviewBoard } from "../../components/board/reviewboard";
import { FaQBoard } from "../../components/board/faqboard";
import { QnABoard } from "../../components/board/qnaboard";
import { GetCookie } from "../../provider/common";
import { EventBoard } from "../../components/board/eventboard";

export default function BoardIndex() {
  const router = useRouter();
  const [title, setTitle] = useState("faq");
  const {
    query: { page },
  } = router;
  const { status } = router.query;

  useEffect(() => {
    if (status) {
      setTitle(status);
    }
  }, [page, status]);
  const transferMenu = async (e) => {
    //login 여부에 따라서 보여주고 안 보여주고 한다.
    if (e.target.value === "QnA" && (await GetCookie("isLogin")) !== "1") {
      alert("로그인이 필요한 페이지 입니다.");
      router.push(`/auth/login?before=/board/home?status=qna`);
    } else {
      router.push(`/board/home?status=${e.target.value}`);
    }
  };

  return (
    <BaseLayout>
      <Box className="mypage">
        <Box className="board_menu">
          <ul>
            <>
              <li
                key="faq"
                className={title === "faq" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="faq">
                  FAQ
                </button>
              </li>
              <li
                key="qna"
                className={title === "qna" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="qna">
                  QnA
                </button>
              </li>
              <li
                key="review"
                className={title === "review" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="review">
                  구매후기
                </button>
              </li>
              <li
                key="notice"
                className={title === "notice" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="notice">
                  공지사항
                </button>
              </li>
              <li
                key="terms"
                className={title === "terms" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="terms">
                  이용약관
                </button>
              </li>
              <li
                key="privacy"
                className={title === "privacy" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="privacy">
                  개인정보취급방침
                </button>
              </li>
              <li
                key="event"
                className={title === "event" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="event">
                  이벤트
                </button>
              </li>
            </>
          </ul>
        </Box>

        {title === "qna" ? (
          <Box className="board_content">
            <h1>QnA</h1> <QnABoard />
          </Box>
        ) : title === "faq" ? (
          <Box className="board_content">
            <div className="center-body">
              <h1>FQA</h1> <FaQBoard />
            </div>
          </Box>
        ) : title === "review" ? (
          <Box className="board_content">
            <div className="center-body">
              <h1>구매후기</h1> <ReviewBoard />
            </div>
          </Box>
        ) : title === "notice" ? (
          <Box className="board_content">
            <div className="center-body">
              <h1>공지사항</h1> <NoticeBoard />
            </div>
          </Box>
        ) : title === "terms" ? (
          <ServiceBoard />
        ) : title === "privacy" ? (
          <PrivacyBoard />
        ) : title === "event" ? (
          <Box className="board_content">
            <div className="center-body">
              <h1>이벤트</h1> <EventBoard />
            </div>
          </Box>
        ) : (
          <Box className="board_content"></Box>
        )}
      </Box>
    </BaseLayout>
  );
}
