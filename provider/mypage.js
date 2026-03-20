/* eslint-disable react-hooks/rules-of-hooks */
import { GetCookie } from "../provider/common";
import { useState } from "react";

// 전역변수
const axios = require("axios").default;
const MASTER_URL = process.env.MASTER_URL;

// 주문내역 검색
export async function inputSearch(keyword) {
  const URL = MASTER_URL + `/api/v2/order?type=order&search=${keyword}`;
  try {
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: "Bearer " + (await GetCookie("token")),
      },
    });

    return res.data.data.contents;
  } catch (e) {
    console.log(e);
    return;
  }
  return;
}
