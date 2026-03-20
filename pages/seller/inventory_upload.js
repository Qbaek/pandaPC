import { Box, Text, Input, Checkbox, Center } from "@chakra-ui/react";
import Link from "next/link";
import BaseLayout from "../../components/base_layout";
import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { GetCookie } from "../../provider/common";
import { isMemberCheck } from "../../provider/auth";
import axios from "axios";
import QuoteTabs from "../../components/tab/quoteTabs";
import styles from "../../styles/pages/seller/inventory_upload.module.css";

const InventoryJexcel = dynamic(
  () => import("../../components/iventory_jexcel"),
  { ssr: false }
);

export default function InventoryUpload() {
  const router = useRouter();
  const { query } = router;
  const [isAgree, setIsAgree] = useState(1);

  const hiddenFileInput = useRef(null);

  useEffect(() => {
    isMemberCheck();
  }, []);

  //  엑셀(탬플릿) 업로드 시작
  const handleChange = (event) => {
    const [file] = [event.target.files[0]];
    uploadExcelFile(file);
    hiddenFileInput.current.value = "";
  };

  const uploadExcelFile = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const url = process.env.PANDA_API_URL + "/api/mall/uploadSellerStockLists";
    try {
      const response = await axios({
        method: "post",
        url: url,
        data: formData,
        headers: {
          Authorization: "Bearer " + (await GetCookie("token")),
          // 'Content-Type': 'multipart/form-data'는 자동으로 설정됩니다
        },
      });

      if (response.status === 200) {
        alert("제품 등록이 완료되었습니다.");
      } else {
        alert("제품 등록에 실패했습니다.");
      }
    } catch (error) {
      console.error("Error during file upload:", error);
      alert("업로드 중 오류가 발생했습니다.");
    }
  };

  const showAlert = () => {
    return new Promise((resolve) => {
      alert("엑셀파일(.xls, .xlsx, .csv)로 업로드 해주세요.");
      resolve();
    });
  };

  const handleClick = async () => {
    await showAlert();
    hiddenFileInput.current.click();
  };
  //  엑셀(탬플릿) 업로드 끝

  return (
    <BaseLayout>
      <QuoteTabs title="재고등록">
        <Box className={styles.base_container}>
          <InventoryJexcel />
        </Box>
      </QuoteTabs>
    </BaseLayout>
  );
}
