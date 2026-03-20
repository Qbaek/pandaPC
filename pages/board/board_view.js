/* eslint-disable @next/next/no-html-link-for-pages */
import {
  Box,
  Text,
  Link,
  Button,
  Textarea,
  Center,
  Heading,
  Flex,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Img,
} from "@chakra-ui/react";
import { GetCookie } from "../../provider/common";
import { getUserInfo } from "../../provider/auth";
import React, { useState, useEffect, useCallback } from "react";
import BaseLayout from "../../components/base_layout";
import { useRouter } from "next/router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUserCircle } from "@fortawesome/free-solid-svg-icons";
import { deleteBoard, updateBoard, addReplies } from "../../provider/board";
import BoardNavigation from "../../components/navi/boardNavi";

// 전역변수
const axios = require("axios").default;
const MASTER_URL = process.env.MASTER_URL;

export default function BoardView() {
  const router = useRouter();
  const { query } = router;
  const [viewMain, setViewMain] = useState("");
  const [viewReplies, setViewReplies] = useState("");
  const [saveReplies, setSaveReplies] = useState("");
  const [replyContent, setReplyContent] = useState("");
  const [type, setType] = useState("");
  const [hidden, setHidden] = useState(true);
  const [replyHidden, setReplyHidden] = useState(true);
  const [contents, setContents] = useState("");
  const [replyUpdateContents, setReplyUpdateContents] = useState("");
  const [level, setLevel] = useState("");
  const [title, setTitle] = useState("");

  useEffect(() => {
    setTitle(query.type);

    getData();
  }, []);

  const transferMenu = async (e) => {
    //login 여부에 따라서 보여주고 안 보여주고 한다.
    if (e.target.value === "QnA" && (await GetCookie("isLogin")) !== "1") {
      alert("로그인이 필요한 페이지 입니다.");
      router.push(`/auth/login?before=/board/home?status=qna`);
    } else {
      router.push(`/board/home?status=${e.target.value}`);
    }
  };

  // 화면이 시작했을때 시작되는 함수들
  const getData = async () => {
    let res = await getUserInfo();
    setLevel(res.mb_level);
    setType(query.type);
    getViewData(await GetCookie("token"));
  };

  // 데이터 불러와서 렌더링하는 함수
  const getViewData = async (token) => {
    // 공지사항 상세페이지
    if (query.type === "notice") {
      const URL = MASTER_URL + `/api/v2/board/${query.no}?type=notice`;
      const res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      setViewMain(res.data.data);
    } else {
      // QnA 상세페이지
      const URL = MASTER_URL + `/api/v2/board/${query.no}?type=qa`;
      const res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      setViewMain(res.data.data[0]);
      setViewReplies(res.data.data.replied);
      setSaveReplies(res.data.data.replied);
    }
  };

  // QnA 댓글 등록 함수
  const _addReply = async () => {
    const resStatus = await addReplies(query.no, replyContent);
    if (resStatus == 200) {
      alert("댓글이 등록되었습니다.");
      getViewData(await GetCookie("token"));
      setReplyContent("");
    }
  };

  // 댓글 수정  박스 필터링
  const _editReply = async (i, mb_id) => {
    // 권한체크
    let res = await getUserInfo();
    if (res.mb_id !== mb_id) {
      alert("권한이 없습니다.");
      return;
    }
    const newReply = viewReplies;
    const newViewReply = newReply.filter((e) => {
      return e == viewReplies[i];
    });
    setViewReplies(newViewReply);
    setReplyHidden(false);
  };

  // 게시판 수정
  const _handleEditBtn = async (mb_id) => {
    if (type == "notice") {
      setContents("");
      setHidden(!hidden);
      return;
    } else {
      // 권한체크
      let res = await getUserInfo();
      if (res.mb_id !== mb_id) {
        alert("권한이 없습니다.");
        return;
      }
      setContents("");
      setHidden(!hidden);
    }
  };
  const _updateBoard = async (wr_id, replyUpdateContents) => {
    const resStatus = await updateBoard(wr_id, replyUpdateContents);
    if (resStatus == 204) {
      setReplyHidden(!replyHidden);
      setReplyUpdateContents("");
      setViewReplies(saveReplies);
      getViewData(await GetCookie("token"));
    }
  };

  // 댓글 수정 취소 함수
  const _handleEditCancleBtn = (type) => {
    if (type == "main") {
      setContents("");
      setHidden(true);
    } else {
      setReplyContent("");
      setViewReplies(saveReplies);
    }
  };

  // 게시글 수정 함수
  async function _editBoard(id, contents) {
    const resStatus = await updateBoard(id, contents, type);
    if (resStatus == 204) {
      getViewData(await GetCookie("token"));
      setHidden(true);
      setReplyHidden(true);
      setContents("");
    }
  }

  // 댓글 삭제
  const _deleteBoard = async (wr_id, mb_id, type) => {
    const resStatus = await deleteBoard(wr_id, mb_id, type);
    if (resStatus == 200) {
      getViewData(await GetCookie("token"));
      setReplyContent("");
    }
  };

  // 댓글 수정을 취소하는 함수
  const _cancleEditReply = () => {
    setReplyHidden(true);
    setViewReplies(saveReplies);
    setReplyUpdateContents("");
  };

  // input state 함수
  const handleOnChange = useCallback((e) => {
    switch (e.target.name) {
      case "updateContent":
        setContents(e.target.value);
        break;
      case "replyContent":
        setReplyContent(e.target.value);
        break;
      case "updateReplyContent":
        setReplyUpdateContents(e.target.value);
        break;
    }
  });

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

        <Box className="mypage_content">
          <div className="center-body">
            <h1>{type === "notice" ? "공지사항" : "QnA"}</h1>
            <Box className="service_view_body">
              <div
                className="service_view_body_info"
                style={{ borderTop: "none" }}
              >
                {type === "notice" ? (
                  <h3>{viewMain ? viewMain.wr_subject : ""}</h3>
                ) : (
                  <div className="service_view_body_qna_info">
                    <h3>{viewMain ? viewMain.wr_subject : ""}</h3>
                    <div>
                      <span>{viewMain ? viewMain.wr_name : ""}</span>
                    </div>
                  </div>
                )}

                <span></span>
                <span className="service_view_body_date">
                  {viewMain
                    ? viewMain.wr_datetime
                        .substr(0, 10)
                        .replace(/[년월]/gi, "-")
                    : ""}
                </span>

                {
                  <Text>
                    {viewMain ? (
                      viewMain.wr_1 !== "" ? (
                        <Img margin="0 auto 0.75rem" src={viewMain.wr_1}></Img>
                      ) : (
                        ""
                      )
                    ) : (
                      ""
                    )}
                  </Text>
                }
                {viewMain ? (
                  <div
                    className="service_view_body_cont"
                    dangerouslySetInnerHTML={{
                      __html: viewMain.wr_content,
                    }}
                  />
                ) : (
                  <Box />
                )}
                {type === "notice" ? (
                  level == 10 ? (
                    <>
                      <button
                        className="service_view_notice_edit"
                        onClick={() => {
                          _handleEditBtn(viewMain.mb_id);
                        }}
                      >
                        공지사항 수정
                      </button>
                      <button
                        className="service_view_notice_del"
                        onClick={() =>
                          deleteBoard(
                            viewMain.wr_parent,
                            viewMain.mb_id,
                            "notice"
                          )
                        }
                      >
                        공지사항 삭제
                      </button>
                      <a
                        className="service_view_body_list"
                        href="/board/home?status=notice"
                      >
                        목록
                      </a>
                    </>
                  ) : (
                    <>
                      <a
                        className="service_view_body_list"
                        href="/board/home?status=notice"
                      >
                        목록
                      </a>
                    </>
                  )
                ) : hidden ? (
                  <div style={{ float: "right" }}>
                    <button
                      className="service_view_notice_edit"
                      onClick={() => {
                        _handleEditBtn(viewMain.mb_id);
                      }}
                    >
                      게시글 수정
                    </button>
                    <button
                      className="service_view_notice_del"
                      onClick={() =>
                        deleteBoard(viewMain.wr_parent, viewMain.mb_id, "board")
                      }
                    >
                      게시글 삭제
                    </button>
                  </div>
                ) : (
                  ""
                )}
                {hidden ? (
                  ""
                ) : (
                  <div className="notice_edit">
                    <textarea
                      className="write-content"
                      placeholder="내용을 입력해 주세요"
                      value={contents}
                      onChange={handleOnChange}
                      name="updateContent"
                    />
                    <div>
                      <button
                        className="service_view_notice_del"
                        onClick={() =>
                          _editBoard(viewMain.wr_id, contents, type)
                        }
                      >
                        수정 등록
                      </button>
                      <button
                        className="service_view_notice_edit"
                        onClick={() => _handleEditCancleBtn("main")}
                      >
                        취소
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </Box>
            {/* 댓글 */}
            {viewReplies.length > 0
              ? viewReplies.map((e, i) => (
                  <>
                    <div className="service_view_body_info service_view_admin_info">
                      <FontAwesomeIcon icon={faUserCircle} />
                      <span style={{ color: "#111" }}>{e.wr_name}</span>

                      <span>{e.wr_datetime.substr(0, 10)}</span>
                    </div>

                    {/* 본문 */}
                    <div
                      className="service_view_body_cont"
                      dangerouslySetInnerHTML={{ __html: e.wr_content }}
                    />
                    <Box />

                    <Box>
                      {replyHidden ? (
                        <div className="notice_edit">
                          {/* =====수정 삭제 보류 */}
                          <div>
                            <button
                              className="service_view_notice_edit"
                              onClick={() => {
                                _editReply(i, e.mb_id);
                              }}
                            >
                              댓글 수정
                            </button>
                            <button
                              className="service_view_notice_del"
                              onClick={() =>
                                _deleteBoard(e.wr_id, e.mb_id, "reply")
                              }
                            >
                              댓글 삭제
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="notice_edit">
                          <textarea
                            placeholder="수정할 댓글 내용을 입력해주세요"
                            value={replyUpdateContents}
                            onChange={handleOnChange}
                            className="view-write__input"
                            name="updateReplyContent"
                          />
                          <div>
                            <button
                              className="service_view_notice_del"
                              onClick={() =>
                                _updateBoard(e.wr_id, replyUpdateContents)
                              }
                            >
                              수정 등록
                            </button>
                            <button
                              className="service_view_notice_edit"
                              onClick={() => _cancleEditReply("reply")}
                            >
                              취소
                            </button>
                          </div>
                        </div>
                      )}
                    </Box>
                  </>
                ))
              : ""}
            {/* 댓글 수정을 하면 아래 상자 숨기기*/}
            {replyHidden ? (
              type === "notice" ? (
                ""
              ) : (
                <div className="notice_edit">
                  <textarea
                    className="write-content"
                    placeholder="내용을 입력해주세요"
                    value={replyContent}
                    onChange={handleOnChange}
                    name="replyContent"
                  />
                  <div>
                    <a
                      href="/board/home?status=qna"
                      className="service_view_notice_edit"
                    >
                      목록으로
                    </a>

                    <button
                      className="service_view_notice_del"
                      onClick={_addReply}
                    >
                      댓글 등록
                    </button>
                  </div>
                </div>
              )
            ) : (
              ""
            )}
          </div>
        </Box>
      </Box>
    </BaseLayout>
  );
}
