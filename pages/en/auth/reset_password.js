import {
  Text,
  Input,
  InputGroup,
  InputRightElement,
  Table,
  Link,
  Button,
  Checkbox,
  Stack,
  Center,
  Wrap,
  WrapItem,
  Box,
} from "@chakra-ui/react";
import React, { useState, useCallback, useEffect } from "react";
import BaseLayout from "../../../components/en/index_layout";
import { useRouter } from "next/router";
import { setNewPassword } from "../../../provider/auth";

export default function AuthReqPassword() {
  const router = useRouter();
  const { email, key } = router.query;
  const [password1, setPassword1] = useState("");
  const [password2, setPassword2] = useState("");

  // input 상태 함수
  const _handleChange = useCallback((e) => {
    const { name, value } = e.target;
    switch (name) {
      case "email":
        setEmail(value);
        break;
      case "password1":
        setPassword1(value);
        break;
      case "password2":
        setPassword2(value);
        break;
    }
  });

  // 암호 재설정 함수
  const _changePassword = async () => {
    // 항목 빈칸 여부 체크
    if (password1 !== "" || password2 !== "") {
      // 비밀번호 일치여부 체크
      if (password1 !== password2) {
        alert("The passwords do not match.");
        setPassword1("");
        setPassword2("");
        return;
      } else {
        setNewPassword(atob(email), key, password1);
      }
      return;
    } else {
      alert("Please fill out your password.");
      return;
    }
  };

  return (
    <BaseLayout>
      <Box className="base_container">
        <Box className="req-password__base">
          <Text className="req-password__title">Reset Password</Text>
          <Box className="req-password__box flex-column-center">
            <Input
              className="req-password__input"
              placeholder="Please enter your password."
              value={password1}
              type="password"
              name="password1"
              onChange={_handleChange}
            />
            <Input
              className={
                password1 !== password2
                  ? `border-red req-password__input`
                  : "req-password__input"
              }
              placeholder="Please enter your password again."
              value={password2}
              type="password"
              name="password2"
              onChange={_handleChange}
            />
            <Button className="req-password__btn" onClick={_changePassword}>
              Reset Password
            </Button>
          </Box>
        </Box>
      </Box>
    </BaseLayout>
  );
}
