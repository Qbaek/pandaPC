import { Box } from "@chakra-ui/react";

import BaseLayout from "../../../components/en/index_layout";
import React, { useState, useEffect, useCallback } from "react";
import { GetCookie } from "../../../provider/common";

// 전역변수
const axios = require("axios").default;
const MASTER_URL = process.env.MASTER_URL;

export default function OrderNum() {
  const [orderNum, setOrderNum] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {}, []);

  // 주문내역 데이터 불러오기
  const checkEmail = async () => {
    const URL = MASTER_URL + `/api/v2/order/${orderNum}`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${await GetCookie("token")}`,
      },
    });
    if (res.data.msg === "no data") {
      alert("Invalid order number.");
      setEmail("");
      setOrderNum("");
      return;
    } else {
      if (res.data.data.od_email !== email) {
        alert("The email does not match the order number.");
        setEmail("");
        setOrderNum("");
        return;
      } else {
        return true;
      }
    }
  };

  const handleOrderInfo = async () => {
    event.preventDefault();
    if ((await checkEmail()) === true) {
      window.location.href = `/en/mypage/order/${orderNum}`;
      return;
    }
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    switch (name) {
      case "email":
        setEmail(value);
        break;
      case "orderNum":
        setOrderNum(value);
        break;
    }
  };
  return (
    <BaseLayout>
      <Box className="ordernum-main flex-center">
        <form className="ordernum-form" onSubmit={() => handleOrderInfo()}>
          <label htmlFor="email" className="">
            Email
            <input
              name="email"
              required
              value={email}
              onChange={onChange}
              className="orderNum-input "
              type="email"
              id="email"
              placeholder="Please enter your email."
            />
          </label>
          <label htmlFor="orderNumber" className="">
            Order Number
            <input
              name="orderNum"
              required
              value={orderNum}
              onChange={onChange}
              className="orderNum-input "
              type="number"
              id="orderNumber"
              placeholder="Please enter your order number."
            />
          </label>
          <button className="flex-center">
            <div className="orderNum-btn flex-center">
              Check Order for Non-Member
            </div>
          </button>
        </form>
      </Box>
    </BaseLayout>
  );
}
