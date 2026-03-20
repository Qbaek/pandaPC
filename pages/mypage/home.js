/* eslint-disable @next/next/no-html-link-for-pages */
import { Box } from "@chakra-ui/react";
import Link from "next/link";
import BaseLayout from "../../components/base_layout";
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { useRouter } from "next/router";
import { isMemberCheck } from "../../provider/auth";
import { GetCookie } from "../../provider/common";

// mypage 주요 지표 component(마이페이지안에 보여지는 지표)
import OrderingProgress from "../../components/mypage/dashboard/orderingprogress";
import RecentQuote from "../../components/mypage/dashboard/recentquote";
import RecentPoint from "../../components/mypage/dashboard/recentpoint";
import RecentCoupon from "../../components/mypage/dashboard/recentcoupon";
import RecentOrder from "../../components/mypage/dashboard/recentorder";
// 상단에 눌렀을때 보여지는 화면
import MemberInfo from "../../components/mypage/memberinfo";
import Order from "../../components/mypage/order";
import Delivery from "../../components/mypage/delivery";
import Point from "../../components/mypage/point";
import Coupon from "../../components/mypage/coupon";
import Favorite from "../../components/mypage/favorite";
const axios = require("axios").default;

export default function MypageIndex() {
  // 전체 페이지 공통 사용
  const router = useRouter();
  const { path } = router.query;
  const [title, setTitle] = useState("mypage");
  const transferMenu = async (e) => {
    router.push(`/mypage/home?path=${e.target.value}`);
  };
  const [sellerPageState, setSellePageStage] = useState("");

  useEffect(() => {
    isMemberCheck();
    changeSellerPageState();
    if (path) {
      setTitle(path);
    }
  }, [path]);
  // 마이페이지
  // 마이페이지 더보기 버튼 이통
  const goToMore = async (e) => {
    if (e.target.value === "order") {
      router.push(`/mypage/home?path=order`);
    } else if (e.target.value === "quote") {
      router.push("/estimate/quote_lists");
    } else if (e.target.value === "point") {
      router.push(`/mypage/home?path=point`);
    } else if (e.target.value === "coupon") {
      router.push(`/mypage/home?path=coupon`);
    }
  };

  const changeSellerPageState = async () => {
    const approvedApi = process.env.PANDA_API_URL + "/api/auth/sellerDecode";
    const token = await GetCookie("token");
    const approvedRes = await axios.post(
      approvedApi,
      {
        token: token,
      },
      {
        headers: {
          "content-type": "application/json",
        },
      }
    );

    setSellePageStage(approvedRes.data.data);
  };

  const checkApproved = async () => {
    const approvedApi = process.env.PANDA_API_URL + "/api/auth/sellerDecode";
    const token = await GetCookie("token");
    const approvedRes = await axios.post(
      approvedApi,
      {
        token: token,
      },
      {
        headers: {
          "content-type": "application/json",
        },
      }
    );

    const approvedCondition = approvedRes.data.data;
    if (approvedCondition === "not_login") {
      alert("로그인 후 이용해주세요.");
      const href = `/auth/login`;
      router.push(href);
    } else if (approvedCondition === "submitted") {
      alert("승인 대기중입니다.\n영업일 기준 1일내로 연락드리겠습니다.");
    } else if (approvedCondition === "not_approved") {
      const href = "/board/register";
      router.push(href);
    } else if (approvedCondition === "approved") {
      const href = "/seller/dashboard";
      router.push(href);
    }
  };

  const menuList = [
    "main",
    "info",
    "order",
    "address",
    "point",
    "coupon",
    "wishlist",
  ];

  return (
    <BaseLayout>
      <Box className="mypage">
        <Box className="mypage_menu">
          <ul>
            <>
              <li
                key="main"
                className={title === "main" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="main">
                  마이페이지
                </button>
              </li>
              <li
                key="info"
                className={title === "info" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="info">
                  회원정보
                </button>
              </li>
              <li
                key="order"
                className={title === "order" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="order">
                  주문내역
                </button>
              </li>
              <li
                key="address"
                className={title === "address" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="address">
                  배송지 관리
                </button>
              </li>
              <li
                key="point"
                className={title === "point" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="point">
                  포인트
                </button>
              </li>
              <li
                key="coupon"
                className={title === "coupon" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="coupon">
                  쿠폰
                </button>
              </li>
              <li
                key="wishlist"
                className={title === "wishlist" ? `${title} active` : ""}
              >
                <button onClick={transferMenu} value="wishlist">
                  찜리스트
                </button>
              </li>
            </>
          </ul>
        </Box>

        <Box className="mypage_content">
          {title === "main" ? (
            <div className="center-body mypage_home">
              <Box className="mypage_tit_area">
                <h1>마이페이지</h1>
              </Box>

              <Box
                width="fit-content"
                mr="15px"
                onClick={checkApproved}
                className="mypage_gotoseller"
              >
                <Link href="#">
                  {sellerPageState === "submitted" ||
                  sellerPageState === "approved"
                    ? "판매자페이지"
                    : sellerPageState === "not_approved"
                    ? "판매자신청"
                    : "판매자신청"}
                </Link>
              </Box>
              <div className="mypage_home_body">
                <OrderingProgress />
                <div>
                  <h3>
                    주문내역
                    <span>최근 진행중인 주문정보입니다.</span>
                  </h3>
                  <button
                    className="mypage_home_more_btn"
                    value="order"
                    onClick={goToMore}
                  >
                    더보기
                  </button>
                  <RecentOrder />
                </div>

                <div className="mypage_homer_quote_recent">
                  <h3>최근 견적</h3>
                  <button
                    className="mypage_home_more_btn"
                    value="quote"
                    onClick={goToMore}
                  >
                    더보기
                  </button>
                  <RecentQuote />
                </div>
                <div className="mypage_homer_point_recent">
                  <h3>포인트 내역</h3>
                  <button
                    className="mypage_home_more_btn"
                    value="point"
                    onClick={goToMore}
                  >
                    더보기
                  </button>
                  <RecentPoint />
                </div>

                <div className="mypage_homer_point_recent">
                  <h3>쿠폰 내역</h3>
                  <button
                    className="mypage_home_more_btn"
                    value="coupon"
                    onClick={goToMore}
                  >
                    더보기
                  </button>
                  <RecentCoupon />
                </div>
              </div>
            </div>
          ) : title === "info" ? (
            <div className="center-body">
              <Box className="mypage_tit_area">
                <h1>회원정보</h1>
              </Box>
              <MemberInfo />
            </div>
          ) : title === "order" ? (
            <div className="center-body">
              <Box className="mypage_tit_area">
                <h1>주문내역</h1>
              </Box>
              <Order />
            </div>
          ) : title === "address" ? (
            <div className="center-body">
              <Box className="mypage_tit_area">
                <h1>배송지 관리</h1>
              </Box>
              <Delivery />
            </div>
          ) : title === "point" ? (
            <div className="center-body">
              <Box className="mypage_tit_area">
                <h1>포인트</h1>
              </Box>
              <Point />
            </div>
          ) : title === "coupon" ? (
            <div className="center-body">
              <Box className="mypage_tit_area">
                <h1>쿠폰</h1>
              </Box>
              <Coupon />
            </div>
          ) : title === "wishlist" ? (
            <div className="center-body">
              <Box className="mypage_tit_area">
                <h1>찜리스트</h1>
              </Box>
              <Favorite />
            </div>
          ) : (
            ""
          )}
        </Box>
      </Box>
    </BaseLayout>
  );
}
