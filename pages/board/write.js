import {
  Box,
  Input,
  Link,
  Center,
  Heading,
  Flex,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Button,
  Checkbox,
  Textarea,
} from "@chakra-ui/react";
import { GetCookie } from "../../provider/common";
import React, { useState, useEffect, useCallback } from "react";
import BaseLayout from "../../components/base_layout";
import { useDropzone } from "react-dropzone";
import { registerBoard } from "../../provider/board";
import { getUserInfo } from "../../provider/auth";
import { useRouter } from "next/router";
import BoardNavigation from "../../components/navi/writeNav";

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
    getData();
  }, []);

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

          <Box width="20px"></Box>
          <Box className="write-background">
            {type == "notice" ? (
              <Box className="write-text">공지사항 작성</Box>
            ) : (
              <Box className="write-text">문의 작성</Box>
            )}
            <Input
              className="write-subject"
              placeholder="제목을 입력해 주세요"
              value={subject}
              onChange={handleSubject}
            />
            <Textarea
              className="write-content"
              placeholder="내용을 입력해 주세요"
              value={content}
              onChange={handleContent}
            />
            <Box className="write-box-checkbox">
              <Checkbox
                className="write-checkbox"
                defaultIsChecked
                onChange={handleCheckout}
              >
                이메일로 답변받기{" "}
              </Checkbox>
            </Box>
            <Box margin="20px 0px">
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
            </Box>
            <Button
              className="write-register-btn"
              onClick={() =>
                registerBoard(type, subject, content, isEmail, fileName)
              }
            >
              등록
            </Button>
          </Box>
        </Flex>
      </Box>
    </BaseLayout>
  );
}
