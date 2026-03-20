import React, { useEffect } from "react";
import { useRouter } from "next/router";
import { SetToken, SetCookie, GetCookie } from "../../provider/common";
import { forceLogin } from "../../provider/auth";

const axios = require("axios").default;

export default function Move() {
  const router = useRouter();
  const { admin_mb_no, user_mb_email } = router.query;

  useEffect(() => {
    const init = async () => {
      if (admin_mb_no && user_mb_email) {
        await checkAdmin(admin_mb_no);
      }
    };
    init();
  }, [admin_mb_no, user_mb_email]);

  const checkAdmin = async (admin_mb_no) => {
    if (admin_mb_no !== undefined) {
      const URL = `${process.env.PANDA_API_URL}/api/user/admin_check?mb_no=${admin_mb_no}`;
      const res = await axios.get(URL);
      // 관리자인 경우 mb_email
      if (res.data.data.isAdmin === true) {
        // 해당 아이디로 force login
        await isAdminRequest(user_mb_email);
        // await loadData(es_id);
      }
    }
  };

  const isAdminRequest = async (user_mb_email) => {
    const accessToken = await forceLogin(user_mb_email);
    await SetToken(accessToken);
    await SetCookie("isLogin", 1);
    const targetURL = `/cart/view`;
    router.push(targetURL);
  };

  return null;
}
