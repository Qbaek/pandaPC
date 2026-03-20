import {
  Box,
  Button,
  Checkbox,
  Center,
  Flex,
  Spacer,
  ListItem,
  OrderedList,
  SimpleGrid,
  RadioGroup,
  Radio,
} from "@chakra-ui/react";
import BaseLayout from "../../components/base_layout";
import React, { useCallback, useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { estimateCntState } from "../../atoms/state";
import { estimateFile, getEstimateData } from "../api/estimate";
import { useRecoilState } from "recoil";
import axios from "axios";
import { GetCookie } from "../../provider/common";
import { isMemberCheck } from "../../provider/auth";
import { useRouter } from "next/router";
import Link from "next/link";

export default function RequestFile() {
  const [isuploading, setIsUploading] = useState(false);
  const [rFileName, setRFileName] = useState("");
  const [fileName, setFileName] = useState("");
  const [uploadingText, setUploadingText] = useState("파일을 업로드 중입니다.");
  const [fileUrl, setFileUrl] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [plzCOC, setplzCOC] = useState(false);
  const [plzStock, setplzStock] = useState(false);
  const [plzPrice, setplzPrice] = useState(false);
  const [hide, setHide] = useState(1);
  const [estimateCnt, setEstimateCnt] = useRecoilState(estimateCntState);
  const router = useRouter();
  const [manual, setManual] = useState("off");

  const onDrop = useCallback(async (acceptedFiles) => {
    //파일 업로드를 시작함
    setIsUploading(true);
    // Do something with the files
    setFileSize(acceptedFiles[0]["size"]);
    setRFileName(acceptedFiles[0]["name"]);
    var formData = new FormData();
    formData.append("file", acceptedFiles[0]);
    const token = await GetCookie("token");
    const data = fetch(
      process.env.PANDA_API_URL +
        "/api/aliyun/upload?extension=excel&type=estimate",
      {
        method: "POST",
        body: formData,
        headers: { Authorization: `Bearer ${token}` },
      }
    )
      .then((response) => response.json())
      .then((response) => {
        setUploadingText("업로드 완료");
        setFileUrl(response.data.file_url);
        setFileName(response.data.file_name);
      });
  }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const checkSubmit = async () => {
    setHide(0);
    if (fileUrl == "") {
      alert(
        "파일이 아직 업로드중이거나 파일이 첨부되지 않았습니다. 확인해주세요"
      );
      return false;
    }

    const res = await estimateFile(fileName, fileSize, rFileName);
    if (res.status == 200) {
      alert("견적등록에 성공하였습니다");
      addEstimateCnt();
      // 등록 후 견적상세페이지로 이동
      window.location.href = `/estimate/done?es_id=${Number(res.es_id)}`;
    } else {
      alert("견적등록에 실패하였습니다.");
    }
    setHide(1);
    return;
  };

  // 견적내역 수량 추가
  const addEstimateCnt = async () => {
    const estimateList = await getEstimateData();
    setEstimateCnt(estimateList.length);
  };

  useEffect(() => {
    isMemberCheck();
  }, []);

  const howToUse = async (e) => {
    setManual("on");
  };

  const manualClose = async (e) => {
    setManual("off");
  };

  return (
    <BaseLayout>
      <Box className="quote_menu">
        <Box>
          <Box className="active">
            <Link href="/estimate/home">견적요청</Link>
          </Box>
          <Box>
            <Link href="/estimate/quote_lists">견적내역</Link>
          </Box>
        </Box>
      </Box>
      <Box className="quote_tit_area">
        <h1 className="quotes_title">
          <span></span>견적요청
        </h1>
      </Box>
      <Box className="quote_request_file_body">
        <Flex>
          <Link
            href="https://partsgo1.oss-ap-northeast-1.aliyuncs.com/etc/pandaparts_sample.xlsx"
            className="quote_request_file_template"
          >
            <Button>템플릿 다운로드</Button>
          </Link>

          <Spacer />
          <Box className="quote_request_file_how_bx ">
            <Button className="quote_request_file_how" onClick={howToUse}>
              ?
            </Button>
            {manual === "on" ? (
              <Box
                bg="#fcf8e3"
                p={4}
                color="#8a6d3b"
                border="1px"
                borderColor="#f8efc0"
                mt="10"
                padding="8"
                lineHeight="6"
                marginBottom="5"
                fontSize="13px"
                letterSpacing="-0.5px"
                className="quote_request_file_how_manual"
              >
                <span className="quote_manual_close" onClick={manualClose}>
                  X
                </span>
                <OrderedList>
                  <Box ml="-1em">
                    판다봇 견적은 글로벌 유통사의 실시간 재고와 가격으로 자동
                    매칭됩니다.
                  </Box>
                  <ListItem> 1분이내 견적이 완료됩니다.</ListItem>
                  <ListItem>
                    이메일과 알림톡으로 견적완료를 알려드립니다.
                  </ListItem>
                  <ListItem>견적내역에서 확인하세요.</ListItem>
                  <ListItem>장바구니 이동후 주문해 보세요.</ListItem>
                </OrderedList>
              </Box>
            ) : manual === "off" ? (
              ""
            ) : (
              ""
            )}
          </Box>
        </Flex>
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
        <Box bg="white" className="quote_request_file_checkList">
          <RadioGroup defaultValue="1">
            <Radio
              size="md"
              colorScheme="blue"
              marginRight="5"
              borderColor="gray.300"
              value="qty"
            >
              재고우선
            </Radio>
            <Radio
              size="md"
              colorScheme="blue"
              marginRight="5"
              borderColor="gray.300"
              value="price"
            >
              가격우선
            </Radio>
          </RadioGroup>
          <Checkbox colorScheme="blue" value="1" borderColor="gray.300">
            COC 필수
          </Checkbox>
        </Box>
        {isuploading == true && (
          <p>
            {rFileName} {uploadingText}
          </p>
        )}
        <Center className="quote_request_file_ask_btn">
          {hide == 1 ? (
            <Button onClick={checkSubmit}>견적요청</Button>
          ) : (
            <Button marginBottom={20} />
          )}
        </Center>
      </Box>
    </BaseLayout>
  );
}
