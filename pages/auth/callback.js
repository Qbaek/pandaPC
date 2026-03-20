import {
  Text,
  Input,
  Button,
  Checkbox,
  Stack,
  Center,
  Link,
  Box,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import BaseLayout from "../../components/base_layout";
import React, { useState, useCallback, useEffect } from "react";
import { authLogin, socialLogin, kakaoToken } from "../../provider/auth";
import { GetCartCnt } from "../api/cart";
import { SetToken, SetCookie } from "../../provider/common";
import { useRouter } from "next/router";

const API_URL = process.env.PANDA_API_URL;

export default function CallBack() {
  const router = useRouter();
  useEffect(() => {
    const { type, code, state } = router.query;
    if (type === "kakao") {
      const getKakaoToken = async () => {
        const token = await kakaoToken(code);
        try {
          const tcode = (await token.token_type) + " " + token.access_token;
          if (token.token_type) {
            _socialLogin(type, tcode, "");
          }
        } catch (e) {
          alert(
            "카카오 로그인중 오류가 발생했습니다.\n 잠시후 다시 시도 부탁드립니다"
          );
          console.error(e);
        }
      };
      getKakaoToken();
    } else {
      _socialLogin(type, code, state);
    }
  }, []);

  const _socialLogin = async (type, code, state, before) => {
    const data = await socialLogin(type, code, state);
    if (data.status === 201) {
      await SetToken(data.access_token);
      await SetCookie("isLogin", 1);
      //장바구니 숫자 최신화
      await GetCartCnt();
      //부모창 페이지 이동
      if (before === undefined) {
        window.opener.location.replace("/");
      } else {
        // 이전페이지로 이동
        window.opener.location.replace(before);
      }
      //팝업창 닫기
      window.close();
    }
  };

  return (
    <>
      <div></div>
    </>
  );
}
