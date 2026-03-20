import { Box, Text, Fade, Stack, useDisclosure } from "@chakra-ui/react";
import BaseLayout from "../../components/base_layout";
import MypageNavigation from "../../components/navi/mypageNavi";
import React, { useState, useEffect, useCallback } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { useRouter } from "next/router";
import { getReferrer } from "../../provider/referrer";
import { GetCookie } from "../../provider/common";
import { getEstimateData } from "../api/estimate";
import Pagination from "react-js-pagination";
import Link from "next/link";

const axios = require("axios").default;
export default function EsimateRequest() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(0);
  const [referrer, setReferrer] = useState("");
  useEffect(() => {
    checkLogin();
    setReferrer(getReferrer());
  }, []);

  // 로그인 체크
  const checkLogin = async () => {
    const loginInfo = await GetCookie("isLogin");
    setIsLogin(loginInfo);
  };

  return (
    <BaseLayout>
      <Box id="quote">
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
        <section className="quote_logos">
          <Box>
            <Box className="quote_logos_tp">
              <h3>판다봇 견적</h3>
              <strong>전자부품 견적의 새로운 기준을 경험하세요.</strong>
              <ul>
                <li>
                  <img src="../../images/brand/search/digikey_logo.png" />
                </li>
                <li className="logo_arrow">
                  <img src="../../images/brand/search/arrow_logo.png" />
                </li>

                <li>
                  <img src="../../images/logo/tti.png" />
                </li>
                <li className="logo_mouser">
                  <img src="../../images/brand/search/mouser_logo.svg.png" />
                </li>
                <li className="logo_element14">
                  <img src="../../images/brand/main/element14_logo.png" />
                </li>
                <li className="logo_onechip">
                  <img src="../../images/brand/search/onechip_logo.png" />
                </li>
                <li className="logo_verical">
                  <img src="../../images/brand/search/verical_logo.png" />
                </li>
                <li>
                  <img src="../../images/logo/future.png" />
                </li>
              </ul>
              <ul>
                <li className="logo_harting">
                  <img src="../../images/brand/main/harting_logo.svg.png" />
                </li>
                <li className="logo_apem">
                  <img src="../../images/logo/apem.png" />
                </li>
                <li className="logo_texasindustry">
                  <img src="../../images/logo/texasinstruments.png" />
                </li>
                <li className="logo_microchip">
                  <img src="../../images/logo/microchip.svg.png" />
                </li>
                <li className="logo_inferion">
                  <img src="../../images/logo/inferion.png" />
                </li>
                <li className="logo_minicircuits">
                  <img src="../../images/logo/minicircuits.png" />
                </li>
                <li className="logo_dfrobot">
                  <img src="../../images/brand/search/dfrobot_logo.png" />
                </li>

                <li>
                  <img src="../../images/logo/rochester.png" />
                </li>
              </ul>
            </Box>
            <Box className="quote_logos_btm">
              <Box>
                <p>
                  <em></em>글로벌 공인 유통사 20+곳 API 실시간 연동
                </p>
                <p>
                  <em></em>제조사 3,000+, 전자부품 1,600만+ 품목 지원
                </p>
                <p>
                  <em></em>자동화된 견적 시스템으로 클릭 한 번에 완료
                </p>
                <p>
                  <em></em>정품 인증을 위한 100% COC(Certificate of Compliance)
                  제공
                </p>
              </Box>
            </Box>
          </Box>
        </section>
        <Box className="quote_goto">
          <p>견적유형을 선택해 주세요.</p>
          <Box>
            <Link href="/estimate/quote_request" passHref>
              <a
                onClick={(e) => {
                  e.preventDefault(); // Next.js 라우팅 막기
                  window.location.href = "/estimate/quote_request"; // 강제 새로고침 이동
                }}
              >
                일반 견적요청
              </a>
            </Link>
            <Link href="/estimate/quote_request_file" passHref>
              <a
                onClick={(e) => {
                  e.preventDefault();
                  window.location.href = "/estimate/quote_request_file";
                }}
              >
                BOM 견적요청
              </a>
            </Link>
          </Box>
        </Box>
      </Box>
    </BaseLayout>
  );
}
