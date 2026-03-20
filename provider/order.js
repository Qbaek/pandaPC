import axios from "axios";
import { GetCookie, SetCookie } from "../provider/common";

const { createHash } = require("crypto");

export async function GetOrderData(od_id) {
  const res = await axios.get(
    process.env.MASTER_URL + "/api/v2/order/" + od_id,
    {
      headers: {
        "content-type": "application/json",
      },
    }
  );
  const data = await res.data.data;
  return data;
}

export async function GetUserInfo() {
  const res = await axios.get(process.env.MASTER_URL + "/api/auth/decode", {
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ` + (await GetCookie("token")),
    },
  });
  const data = await res.data.data;
  return data;
}

export async function PaymentCreate(state) {
  // const info = { order_info: state };
  // const data = fetch(process.env.MASTER_URL + "/api/v2/payment?type=order", {
  //   method: "POST",
  //   headers: {
  //     "Content-Type": "application/json;charset=utf-8",
  //     Authorization: "Bearer " + (await GetCookie("token")),
  //   },
  //   body: JSON.stringify(info),
  // })
  //   .then((response) => response.json())
  //   .then((response) => {
  //     console.log(response);
  //   });
  const res = await axios.post(
    process.env.MASTER_URL + "/api/v2/payment?type=order",
    { order_info: state },
    {
      headers: {
        Authorization: "Bearer " + (await GetCookie("token")),
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      crossdomain: true,
      withCredentials: true,
    }
  );
  const data = await res.data;
  if (data) {
    return data;
  } else {
    alert(
      "주문처리중 오류가 발생했습니다. 잠시후 다시 한번 시도 부탁드립니다."
    );
  }
}

export function hash(string) {
  return createHash("sha256").update(string).digest("hex");
}

export function makeSignature(oid, price, timestamp) {
  const text = "oid=" + oid + "&price=" + price + "&timestamp=" + timestamp;
  return hash(text);
}
