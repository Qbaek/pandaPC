import {
  Box,
  Link,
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

  return (
    <BaseLayout>
      <Box className="base_container">
        <Center
          bg=""
          w="1000px"
          color="white"
          mt="30
      "
        ></Center>
        <Box
          bg="#fcf8e3"
          w="100%"
          p={4}
          color="#8a6d3b"
          borderRadius="10"
          border="1px"
          borderColor="#f8efc0"
          mt="10"
          padding="8"
          lineHeight="6"
          marginBottom="5"
          fontSize="13px"
          letterSpacing="-0.5px"
        >
          <OrderedList>
            <ListItem> BOM 견적요청을 해주세요.</ListItem>
            <ListItem>
              부품번호와 제조사, 수량을 정확하게 입력해주세요.
            </ListItem>
            <ListItem>
              요청이후 자동견적은 3분이내 완료되며 완료여부는 메일 또는
              알림톡으로 알려드립니다.
            </ListItem>
            <ListItem>견적내역에서 확인하고 관리하세요.</ListItem>
            <ListItem>엑셀로 다운로드도 받을 수 있어요.</ListItem>
            <ListItem>장바구니 이동후 주문해보세요.</ListItem>
            (판다봇은 디지키, 마우저, 애로우 등 비교 후 최적의 조건을
            찾아드립니다. )
          </OrderedList>
        </Box>
        <Flex>
          <Link href="https://partsgo1.oss-ap-northeast-1.aliyuncs.com/etc/pandaparts_sample.xlsx">
            <Button>템플릿 다운로드</Button>
          </Link>
          <Spacer />
          <Box p="6" bg="white" style={{ display: "flex" }}>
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
        {isuploading == true && (
          <p>
            {rFileName} {uploadingText}
          </p>
        )}
        <Center>
          {hide == 1 ? (
            <Button
              colorScheme="red"
              variant="outline"
              padding="7"
              marginTop={20}
              fontSize="16"
              letterSpacing="-1px"
              width="20%"
              marginBottom={20}
              onClick={checkSubmit}
            >
              견적요청
            </Button>
          ) : (
            <Button
              colorScheme="red"
              variant="outline"
              padding="7"
              marginTop={20}
              fontSize="16"
              letterSpacing="-1px"
              width="20%"
              marginBottom={20}
            />
          )}
        </Center>
      </Box>
    </BaseLayout>
  );
}
