import { Box } from "@chakra-ui/react";
import { GetCookie } from "../../provider/common";
import React, { useState, useEffect, useCallback } from "react";
import BaseLayout from "../../components/base_layout";
import { useDropzone } from "react-dropzone";
import { registerBoard } from "../../provider/board";
import { getUserInfo } from "../../provider/auth";
import { useRouter } from "next/router";

export default function BoardWrite() {
  const router = useRouter();
  const { type } = router.query;
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [isEmail, setEmail] = useState(1);
  const [mb_id, setMbid] = useState("");
  const [uploadingText, setUploadingText] = useState("파일을 업로드 중입니다.");
  const [isuploading, setIsUploading] = useState(false);
  const [fileSize, setFileSize] = useState(0);
  const [rFileName, setRFileName] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [title, setTitle] = useState("");

  const getData = async () => {
    getMemberId();
  };

  const onDrop = useCallback((acceptedFiles) => {
    //파일 업로드를 시작함
    setIsUploading(true);
    // Do something with the files
    setFileSize(acceptedFiles[0]["size"]);
    setRFileName(acceptedFiles[0]["name"]);
    var formData = new FormData();
    formData.append("file", acceptedFiles[0]);
    fetch("https://napi.partsgo.co.kr/file/image_upload", {
      method: "POST",
      body: formData,
    })
      .then((response) => response.json())
      .then((response) => {
        if (Number(response.status) == 500) {
          setUploadingText("허용되지 않는 확장자입니다");
          alert("허용되지 않는 확장자입니다");
          return;
        }
        setUploadingText("업로드 완료");
        setFileUrl(response.data.file_url);
        setFileName(response.data.file_name);
      });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  // MemberId 가져오기
  const getMemberId = async () => {
    const res = await getUserInfo();
    setMbid(res.mb_id);
  };

  // input state 함수
  const handleSubject = useCallback((e) => {
    setSubject(e.target.value);
  });
  const handleContent = useCallback((e) => {
    setContent(e.target.value);
  });

  const handleCheckout = (e) => {
    if (e.target.checked == true) {
      setEmail(1);
    } else {
      setEmail(null);
    }
  };

  useEffect(() => {
    if (type === "notice") {
      setTitle("notice");
    } else {
      setTitle("qna");
    }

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

  return (
    <BaseLayout>
      <Box className="board_menu">
        <ul>
          <>
            <li key="faq" className={title === "faq" ? `${title} active` : ""}>
              <button onClick={transferMenu} value="faq">
                FAQ
              </button>
            </li>
            <li key="qna" className={title === "qna" ? `${title} active` : ""}>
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
          <h1>
            {type == "notice" ? <h1>공지사항 작성</h1> : <h1>QnA 문의작성</h1>}
          </h1>
          <div className="service_view_body">
            <input
              className="service_qna_write_title"
              placeholder="제목을 입력해 주세요"
              value={subject}
              onChange={handleSubject}
            />
            <div className="service_view_body_cont">
              <textarea
                className="service_qna_write_content"
                placeholder="내용을 입력해 주세요"
                value={content}
                onChange={handleContent}
              />
            </div>
            <div
              style={{
                float: "right",
                margin: "20px 0",
              }}
            >
              <input
                type="checkbox"
                className="write-checkbox"
                checked
                onChange={handleCheckout}
              />
              <label style={{ marginLeft: "5px" }}>이메일로 답변받기</label>
            </div>
            <div style={{ clear: "both" }}>
              <div {...getRootProps()} className="dropzone">
                <input {...getInputProps()} />
                {isDragActive ? (
                  <p>파일을 업로드 하려면 여기에 드롭(Drop)하세요 ...</p>
                ) : (
                  <p>
                    마우스로 클릭하거나 드래그앤드롭(Drag & Drop)으로 파일을
                    가져오세요
                  </p>
                )}
              </div>

              {isuploading === true ? (
                <Box height="5px" color="black">
                  {`${rFileName} ${uploadingText}`}
                </Box>
              ) : (
                <Box height="5px" />
              )}
            </div>
            <button
              className="service_qna_write_submit"
              onClick={() =>
                registerBoard(type, subject, content, isEmail, fileName)
              }
            >
              등록
            </button>
          </div>
        </div>
      </Box>
    </BaseLayout>
  );
}
