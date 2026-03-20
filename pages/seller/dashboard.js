import { Box } from "@chakra-ui/react";
import Link from "next/link";
import { GetCookie } from "../../provider/common";
import BaseLayout from "../../components/base_layout";
import React, { useState, useEffect } from "react";
import { isMemberCheck } from "../../provider/auth";
import { useMediaQuery } from "@chakra-ui/react";

import style from "../../styles/pages/seller/dashboard.module.css";
import DoughnutChart from "../../components/chart/doughnut";
import FilledLineChart from "../../components/chart/linechart";
import $ from "jquery";
import { useRouter } from "next/router";
import QuoteTabs from "../../components/tab/quoteTabs";

// 전역변수
const axios = require("axios").default;

export default function SellerPageDashBoard() {
  const [totalCount, setTotalCount] = useState("");
  const [totalApproveCount, setTotalApproveCount] = useState("");
  const router = useRouter();

  useEffect(() => {
    getData();
    isMemberCheck();
  }, []);

  // 주문내역 데이터 불러오기
  const getData = async () => {
    const url = process.env.PANDA_API_URL + `/api/mall/getSellerData`;
    const body = {
      token: await GetCookie("token"),
    };
    try {
      const res = await axios.post(url, body, {
        headers: {
          Authorization: `Bearer ${await GetCookie("token")}`,
        },
      });
      setTotalCount(res.data.data.registered_parts_count);
      setTotalApproveCount(res.data.data.salable_parts_count);
    } catch (e) {
      console.log(e);
    }
  };

  // const preventInventoryEnter = () => {
  //   const userAgent = navigator.userAgent;
  //   const isMobileOrTablet =
  //     /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
  //       userAgent
  //     );
  //   if (isMobileOrTablet) {
  //     alert("모바일 및 태블릿에서는 사용되지 않습니다.");
  //     return; // 화면 전환 방지
  //   } else if (!isMobileOrTablet) {
  //     router.push("/seller/inventory_upload");
  //   }
  // };
  const onClickMonth = () => {
    $("#monthLineChart").show();
    $("#annualLineChart").hide();
  };
  const onClickAnnual = () => {
    $("#monthLineChart").hide();
    $("#annualLineChart").show();
  };

  return (
    <BaseLayout>
      <QuoteTabs title="대시보드">
        <Box className={style.main_container}>
          <div className={style.main_tp}>
            <div className={style.bx_indicator}>
              <h4>등록 부품수</h4>
              <p>{totalCount}건</p>
            </div>
            <div className={style.bx_indicator}>
              <h4>판매가능 부품수</h4>
              <p>{totalApproveCount}건</p>
            </div>
            <div className={style.bx_indicator}>
              <h4>견적 건수</h4>
              <p>준비중입니다</p>
            </div>
            <div className={style.bx_indicator}>
              <h4>주문 건수</h4>
              <p>준비중입니다</p>
            </div>
          </div>
          <div className={style.main_md}>
            <div className={style.main_rt}>
              <h3>Hit Rate</h3>

              <div className={style.chart_frame}>
                <DoughnutChart />
              </div>
            </div>
            <div className={style.main_lft}>
              <div style={{ display: "flex", width: "92%" }}>
                <h3>거래액(준비중)</h3>
                <button onClick={onClickMonth}>월별</button>
                <button onClick={onClickAnnual}>연별</button>
              </div>

              <div className={style.chart_frame}>
                <FilledLineChart />
              </div>
            </div>
          </div>
        </Box>
      </QuoteTabs>
    </BaseLayout>
  );
}
