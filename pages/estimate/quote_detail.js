import { Box } from "@chakra-ui/react";
import BaseLayout from "../../components/base_layout";
import React, { useEffect, useState } from "react";
import "react-datepicker/dist/react-datepicker.css";
// 운영과 스테이지에서 처음에 못 불러오는 경우가 있어서 미리 호출
import "tui-grid/dist/tui-grid.min.css";
import { useRouter } from "next/router";
import { GetCookie } from "../../provider/common";
import dynamic from "next/dynamic";
import Link from "next/link";

const axios = require("axios").default;
const EstimateGrid = dynamic(() => import("../../components/estimate_detail"), {
  ssr: false,
});

export default function QuoteListDetail() {
  const router = useRouter();
  const { es_id, admin_mb_no } = router.query;

  useEffect(() => {
    // 관리자에서 요청한 경우에 자동으로 로그인
    checkAdmin(es_id, admin_mb_no);
    checkEstimateData(es_id);
  }, []);

  const checkEstimateData = async (es_id) => {
    const URL = `${process.env.PANDA_API_URL}/api/estimate/${es_id}`;
    const res = await axios.patch(
      URL,
      { name: "check_flag", value: "Y" },
      {
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${await GetCookie("token")}`,
        },
      }
    );
  };

  const checkAdmin = async (es_id, admin_mb_no) => {
    if (admin_mb_no != undefined) {
      const URL = `${process.env.PANDA_API_URL}/api/user/admin_check?mb_no=${admin_mb_no}`;
      const res = await axios.get(URL);
      // 관리자인 경우
      if (res.data.data.isAdmin === true) {
        await loadData(es_id);
      }
    }
  };

  const isAdminRequest = async (goEstimate) => {
    // es_id에 있는 값으로 무조건 로그인 하려면
    const accessToken = await forceLogin(goEstimate.mb_id);
    await SetToken(accessToken);
    await SetCookie("isLogin", 1);
    window.location.replace(`/estimate/detail?es_id=${es_id}`);
  };

  // es_id 로 go_estimate 요청
  const loadData = async (es_id) => {
    await axios
      .get(`${process.env.PANDA_API_URL}/api/estimate/${es_id}`)
      .then((res) => {
        isAdminRequest(res.data.data.estimate);
      });
  };

  return (
    <BaseLayout>
      <Box className="mypage">
        <Box className="quote_menu">
          <Box>
            <Box>
              <Link href="/estimate/home">견적요청</Link>
            </Box>
            <Box className="active">
              <Link href="/estimate/quote_lists">견적내역</Link>
            </Box>
          </Box>
        </Box>
        <Box className="mypage_content quote_list_detail">
          <EstimateGrid es_id={es_id} />
        </Box>
      </Box>
    </BaseLayout>
  );
}
