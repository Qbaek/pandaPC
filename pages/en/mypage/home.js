/* eslint-disable @next/next/no-html-link-for-pages */
import { Box } from "@chakra-ui/react";
import Link from "next/link";
import BaseLayout from "../../../components/en/index_layout";
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { useRouter } from "next/router";
import { isMemberCheck } from "../../../provider/auth";
import { GetCookie } from "../../../provider/common";

// 상단에 눌렀을때 보여지는 화면
import MemberInfo from "../../../components/en/mypage/memberinfo";
import Order from "../../../components/en/mypage/order";
import Delivery from "../../../components/en/mypage/delivery";
const axios = require("axios").default;

export default function MypageIndex() {
  // 전체 페이지 공통 사용
  const router = useRouter();
  const { path } = router.query;
  const [title, setTitle] = useState("My Account");
  const transferMenu = async (e) => {
    router.push(`/en/mypage/home?path=${e.target.value}`);
  };
  const [sellerPageState, setSellePageStage] = useState("");

  useEffect(() => {
    isMemberCheck();
    changeSellerPageState();
    if (path) {
      setTitle(path);
    }
  }, [path]);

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

  return (
    <BaseLayout>
      <Box className="mypage mypage_en">
        <Box className="mypage_menu">
          <ul>
            <li className="mypage_menu_account_en">
              <button
                onClick={transferMenu}
                value="My Account"
                className={title === "My Account" ? "active" : ""}
              >
                My Account
              </button>
            </li>

            <li className="mypage_menu_order_en">
              <button
                onClick={transferMenu}
                value="Orders"
                className={title === "Orders" ? "active" : ""}
              >
                Order History
              </button>
            </li>

            <li className="mypage_menu_address_en">
              <button
                onClick={transferMenu}
                value="Address"
                className={title === "Address" ? "active" : ""}
              >
                Address
              </button>
            </li>
          </ul>
        </Box>
        <Box className="mypage_content mypage_content_en">
          {title === "My Account" ? (
            <div className="center-body">
              <h1>Settings</h1>
              <MemberInfo />
            </div>
          ) : title === "Orders" ? (
            <div className="center-body">
              <h1>Order History</h1>
              <Order />
            </div>
          ) : title === "Address" ? (
            <div className="center-body">
              <h1>{title}</h1>
              <Delivery />
            </div>
          ) : (
            ""
          )}
        </Box>
      </Box>
    </BaseLayout>
  );
}
