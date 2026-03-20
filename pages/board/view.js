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

  useEffect(() => {
    getData();
  }, []);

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
      <Box className="center">
        <Flex
          color="white"
          templateRows="repeat(2, 1fr)"
          templateColumns="repeat(5, 1fr)"
          gap={4}
          className="center-body"
        >
          <BoardNavigation />
          <Box width="20px" />
          <Box p="" bg="">
            <Center className="center-board_list" mt="10">
              {/* 본문 */}
              <Box className="center-board_list_detail">
                <Text className="view-title">
                  {type === "notice" ? "공지사항" : "QnA"}
                </Text>
                <Box className="view-box">
                  <Box className="view-box__title flex-between">
                    <Text>{viewMain ? viewMain.wr_subject : ""}</Text>
                    {type === "notice" ? (
                      ""
                    ) : (
                      <Text>{viewMain ? viewMain.wr_name : ""}</Text>
                    )}
                  </Box>
                  <Box
                    className={
                      type === "notice"
                        ? "view-box__main-notice"
                        : "view-box__main"
                    }
                  >
                    <Box className="view-box__info flex-between">
                      <Text />
                      <Text>
                        {viewMain
                          ? viewMain.wr_datetime
                              .substr(0, 10)
                              .replace(/[년월]/gi, "-")
                          : ""}
                      </Text>
                    </Box>
                    {
                      <Text>
                        {viewMain ? (
                          viewMain.wr_1 !== "" ? (
                            <Img src={viewMain.wr_1} marginBottom={3}></Img>
                          ) : (
                            ""
                          )
                        ) : (
                          ""
                        )}
                      </Text>
                    }
                    {viewMain ? (
                      <Box
                        dangerouslySetInnerHTML={{
                          __html: viewMain.wr_content,
                        }}
                      />
                    ) : (
                      <Box />
                    )}
                    {type === "notice" ? (
                      level == 10 ? (
                        <Box className="view-box__btn-box">
                          <Button
                            className="view-box__btn"
                            onClick={() => {
                              _handleEditBtn(viewMain.mb_id);
                            }}
                          >
                            공지사항 수정
                          </Button>
                          <Button
                            className="view-box__btn view-btn-color"
                            onClick={() =>
                              deleteBoard(
                                viewMain.wr_parent,
                                viewMain.mb_id,
                                "notice"
                              )
                            }
                          >
                            공지사항 삭제
                          </Button>
                        </Box>
                      ) : (
                        ""
                      )
                    ) : hidden ? (
                      <Box className="view-box__btn-box">
                        <Button
                          className="view-box__btn"
                          onClick={() => {
                            _handleEditBtn(viewMain.mb_id);
                          }}
                        >
                          게시글 수정
                        </Button>
                        <Button
                          className="view-box__btn view-btn-color"
                          onClick={() =>
                            deleteBoard(
                              viewMain.wr_parent,
                              viewMain.mb_id,
                              "board"
                            )
                          }
                        >
                          게시글 삭제
                        </Button>
                      </Box>
                    ) : (
                      <>
                        <Box />
                        <Box />
                        <Box />
                      </>
                    )}
                  </Box>
                  {hidden ? (
                    ""
                  ) : (
                    <Box marginTop="10px">
                      <Textarea
                        className="write-content"
                        placeholder="내용을 입력해 주세요"
                        value={contents}
                        onChange={handleOnChange}
                        name="updateContent"
                      />
                      <Box className="view-box__btn-box" paddingRight="20px">
                        <Button
                          className="view-box__btn"
                          onClick={() =>
                            _editBoard(viewMain.wr_id, contents, type)
                          }
                        >
                          {" "}
                          수정 등록
                        </Button>
                        <Button
                          className="view-box__btn view-btn-color"
                          onClick={() => _handleEditCancleBtn("main")}
                        >
                          취소
                        </Button>
                      </Box>
                    </Box>
                  )}
                </Box>

                {/* 댓글 */}
                {viewReplies.length > 0
                  ? viewReplies.map((e, i) => (
                      <Box className="view-box">
                        <Box className="view-box__main">
                          <Box className="view-box__reply flex-between">
                            <Box className="view-box__reply__box flex-between">
                              <FontAwesomeIcon icon={faUserCircle} />
                              <Text
                                fontWeight="bold"
                                fontSize="12px"
                                marginLeft="5px"
                              >
                                {e.wr_name}
                              </Text>
                              <Box />
                            </Box>
                            <Text>{e.wr_datetime.substr(0, 10)}</Text>
                          </Box>
                          {/* 본문 */}
                          <Box
                            dangerouslySetInnerHTML={{ __html: e.wr_content }}
                          />
                          <Box />
                        </Box>
                        <Box>
                          {replyHidden ? (
                            <>
                              <Box className="view-box__btn-box">
                                {/* =====수정 삭제 보류 */}
                                <Button
                                  className="view-box__btn"
                                  onClick={() => {
                                    _editReply(i, e.mb_id);
                                  }}
                                >
                                  댓글 수정
                                </Button>
                                <Button
                                  className="view-box__btn view-btn-color"
                                  onClick={() =>
                                    _deleteBoard(e.wr_id, e.mb_id, "reply")
                                  }
                                >
                                  댓글 삭제
                                </Button>
                              </Box>
                            </>
                          ) : (
                            <Box marginTop="10px">
                              <Textarea
                                placeholder="수정할 댓글 내용을 입력해주세요"
                                value={replyUpdateContents}
                                onChange={handleOnChange}
                                className="view-write__input"
                                name="updateReplyContent"
                              />
                              <Box
                                className="view-box__btn-box"
                                paddingRight="20px"
                              >
                                <Button
                                  className="view-box__btn"
                                  onClick={() =>
                                    _updateBoard(e.wr_id, replyUpdateContents)
                                  }
                                >
                                  {" "}
                                  수정 등록
                                </Button>
                                <Button
                                  className="view-box__btn view-btn-color"
                                  onClick={() => _cancleEditReply("reply")}
                                >
                                  취소
                                </Button>
                              </Box>
                            </Box>
                          )}
                        </Box>
                      </Box>
                    ))
                  : ""}
                {/* 댓글 수정을 하면 아래 상자 숨기기*/}
                {replyHidden ? (
                  type === "notice" ? (
                    <Box className="view-write__btn-box">
                      <Link href="/board/notice">
                        <Button className="view-write__btn">목록으로</Button>
                      </Link>
                    </Box>
                  ) : (
                    <Box className="view-write">
                      <Textarea
                        placeholder="내용을 입력해주세요"
                        value={replyContent}
                        onChange={handleOnChange}
                        className="view-write__input"
                        name="replyContent"
                      />
                      <Box className="view-write__btn-box">
                        <Link href="/board/qna">
                          <Button className="view-write__btn">목록으로</Button>
                        </Link>
                        <Button
                          className="view-write__btn view-btn-color"
                          onClick={_addReply}
                        >
                          댓글 등록
                        </Button>
                      </Box>
                    </Box>
                  )
                ) : (
                  ""
                )}
              </Box>
            </Center>
          </Box>
        </Flex>
      </Box>
    </BaseLayout>
  );
}
