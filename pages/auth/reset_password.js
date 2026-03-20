import Head from "next/head";
import Image from "next/image";
import styles from "../../styles/Home.module.css";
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
import BaseLayout from "../../components/base_layout";
import { useRouter } from "next/router";
import { setNewPassword } from "../../provider/auth";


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
  const _changePassword = async() =>{
    // 항목 빈칸 여부 체크
    if (password1 !== "" || password2 !== "") {
      // 비밀번호 일치여부 체크
      if(password1 !== password2){
        alert("비밀번호가 서로 일치하지 않습니다.");
        setPassword1('')
        setPassword2('')
      return  
      } else{
        setNewPassword(atob(email), key, password1)
      }
      return
    } else {
      alert("항목을 채워주세요");
      return
    }
  }
  
  return (
    <BaseLayout>
      <Box className="base_container"  >
        <Box className="req-password__base" >
          <Text className="req-password__title">비밀번호 재설정</Text>
         <Box className="req-password__box flex-column-center" >
            <Input className="req-password__input" placeholder="비밀번호를 입력해주세요." value={password1} type='password' name="password1" onChange={_handleChange}/>
            <Input className={password1 !== password2 ? `border-red req-password__input` : "req-password__input"}  placeholder="비밀번호를 한번 더 입력해주세요." value={password2} type='password' name="password2" onChange={_handleChange}/>
            <Button className="req-password__btn" onClick={_changePassword}>비밀번호 재설정</Button>
         </Box>
        </Box>
      </Box>
    </BaseLayout>
  );
}
