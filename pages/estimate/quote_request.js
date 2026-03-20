import {
  Box,
  Button,
  OrderedList,
  ListItem,
  Checkbox,
  Text,
} from "@chakra-ui/react";
import BaseLayout from "../../components/base_layout";
import React, { useState, useEffect, useCallback } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { useRouter } from "next/router";
import { getUserInfo, isMemberCheck } from "../../provider/auth";
import dynamic from "next/dynamic";
import { estimateCntState } from "../../atoms/state";
import { useRecoilState } from "recoil";
import { getEstimateData } from "../api/estimate";
import Link from "next/link";

const Jexcel = dynamic(() => import("../../components/quote_jexcel"), {
  ssr: false,
});

export default function EsimateRequest() {
  const router = useRouter();
  const { query } = router;
  const [title, setTitle] = useState("견적신청");
  const [manual, setManual] = useState("off");

  const transferMenu = async (e) => {
    setTitle(e.target.value);
  };

  const [isAgree, setIsAgree] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [user, setUser] = useState({
    user_name: "",
    user_tel: "",
    user_company: "",
    writer_email: "",
  });
  const [estimateCnt, setEstimateCnt] = useRecoilState(estimateCntState);

  useEffect(() => {
    isMemberCheck();
    (async () => {
      const res = await getUserInfo();
      const loginInfo = {
        user_name: res.mb_name,
        writer_email: res.mb_email,
        user_company: res.mb_nick,
        user_tel: res.mb_tel,
      };
      setUser(loginInfo);
      setName(res.mb_name);
      setPhone(res.mb_tel);
      setEmail(res.mb_email);
      setCompany(res.mb_nick);
    })();
  }, []);

  // 견적내역 수량 추가
  const addEstimateCnt = async () => {
    const estimateList = await getEstimateData();
    setEstimateCnt(estimateList.length);
  };

  // 동의박스
  const handleAgree = useCallback((e) => {
    let checked = e.target.checked;

    // 체크되어있으면 추가
    if (checked === true) {
      setIsAgree(1);
    } else {
      setIsAgree(0);
    }
  });
  const howToUse = async (e) => {
    setManual("on");
  };

  const manualClose = async (e) => {
    setManual("off");
  };

  // input 값 함수
  const handleUserName = useCallback((e) => {
    user.user_name = e.target.value;
    setName(e.target.value);
    setUser(user);
  });
  const handleEmail = useCallback((e) => {
    user.writer_email = e.target.value;
    setEmail(e.target.value);
    setUser(user);
  });
  const handleCompanyName = useCallback((e) => {
    user.user_company = e.target.value;
    setCompany(e.target.value);
    setUser(user);
  });
  const handlePhoneNum = useCallback((e) => {
    user.user_tel = e.target.value;
    setPhone(e.target.value);
    setUser(user);
  });
  const handleWord = useCallback((e) => {
    const special = /[\s\{\}\[\]\/?.,;:|\)*~`!^\_+<>@\#$%&\\\=\(\'\"]/g;
    const character = /[a-z|ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g;
    const ele = e.target;

    if (special.test(ele.value)) {
      ele.value = ele.value.replace(special, "");
      alert("특수문자는 입력할 수 없습니다.");
    } else if (character.test(ele.value)) {
      ele.value = ele.value.replace(character, "");
      alert("문자는 입력할 수 없습니다.");
    }
  });
  return (
    <BaseLayout>
      <Box className="mypage">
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
        <Box className="quote_request_body">
          <div className="quote_content_body">
            <Box className="quote_request_file_how_bx ">
              <h4>요청자 정보</h4>
              <Button className="quote_request_file_how" onClick={howToUse}>
                ?
              </Button>
              {manual === "on" ? (
                <Box
                  bg="#fcf8e3"
                  p={8}
                  color="#8a6d3b"
                  border="1px"
                  borderColor="#f8efc0"
                  mt="10"
                  padding="8"
                  lineHeight="6"
                  marginBottom="5"
                  fontSize="13px"
                  letterSpacing="-0.5px"
                  className="quote_request_file_how_manual"
                >
                  <span className="quote_manual_close" onClick={manualClose}>
                    X
                  </span>
                  {/* manual은 컴바인봇 설명, 그 외는 판다봇 견적 */}
                  {query.type === "manual" ? (
                    <OrderedList>
                      <Box ml="-1em">
                        컴바인봇 견적은 오프라인 전담 소싱팀에서 검증된 셀러와
                        부품을 찾아드립니다.
                      </Box>
                      <ListItem>
                        {" "}
                        복사후 붙여넣기로 간편하게 문의하세요.
                      </ListItem>
                      <ListItem>24시간 이내 견적이 완료됩니다.</ListItem>
                      <ListItem>
                        이메일과 알림톡으로 견적완료를 알려드립니다.
                      </ListItem>
                      <ListItem>견적내역에서 확인하세요.</ListItem>
                      <ListItem>장바구니 이동후 주문해 보세요.</ListItem>
                    </OrderedList>
                  ) : (
                    <OrderedList>
                      <Box ml="-1em">
                        판다봇 견적은 글로벌 유통사의 실시간 재고와 가격으로
                        자동 매칭됩니다.
                      </Box>
                      <ListItem>
                        복사후 붙여넣기로 간편하게 문의하세요.
                      </ListItem>
                      <ListItem> 1분이내 견적이 완료됩니다.</ListItem>
                      <ListItem>
                        이메일과 알림톡으로 견적완료를 알려드립니다.
                      </ListItem>
                      <ListItem>견적내역에서 확인하세요.</ListItem>
                      <ListItem>장바구니 이동후 주문해 보세요.</ListItem>
                    </OrderedList>
                  )}
                </Box>
              ) : manual === "off" ? (
                ""
              ) : (
                ""
              )}
            </Box>
            <table>
              <tbody className="mypage_info_body">
                <tr>
                  <th>
                    {" "}
                    <span>■</span>이름
                  </th>
                  <td>
                    <input onChange={handleUserName} value={name} isDisabled />
                  </td>
                </tr>
                <tr>
                  <th>
                    {" "}
                    <span>■</span>이메일
                  </th>
                  <td>
                    <input onChange={handleEmail} value={email} isDisabled />
                  </td>
                </tr>
                <tr>
                  <th>
                    {" "}
                    <span>■</span>연락처
                  </th>
                  <td>
                    <input
                      onChange={handlePhoneNum}
                      onKeyUp={handleWord}
                      value={phone}
                    />
                  </td>
                </tr>
                <tr>
                  <th>
                    <span>■</span>업체명
                  </th>
                  <td>
                    {" "}
                    <input onChange={handleCompanyName} value={company} />
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="quote_request_agree">
              <Box className="flex-center" marginLeft="40px">
                <Checkbox
                  className="estimate-request__checkbox"
                  value={isAgree}
                  onChange={handleAgree}
                  defaultIsChecked
                />
                <Link
                  href="/board/home?status=privacy"
                  isExternal={true}
                  color="blue"
                >
                  개인정보 취급방침
                </Link>
                <Text>에 동의합니다</Text>
              </Box>
            </div>
          </div>
          <div className="quote_request_table">
            <Jexcel
              isAgree={isAgree}
              addEstimateCnt={addEstimateCnt}
              isManual={query.type}
              user={user}
            />
          </div>
        </Box>
      </Box>
    </BaseLayout>
  );
}
