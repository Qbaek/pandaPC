/* eslint-disable @next/next/no-html-link-for-pages */
import { RadioGroup, Radio } from "@chakra-ui/react";
import { useEffect, useState, useCallback } from "react";
import { GetCookie } from "../../provider/common";
import { getUserInfo } from "../../provider/auth";
const axios = require("axios").default;

function MemberInfo() {
  // 회원정보수정
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [tel, setPhoneNum] = useState("");
  const [getEmail, setGetEmail] = useState(0);

  useEffect(() => {
    getToken();
    // 가장 최신 내역 견적 내역 조회
    userInfo();
  }, []);

  // 회원정보 수정
  // 회사명 및 연락처 input 적용
  const handleCompanyName = useCallback((e) => {
    setCompanyName(e.target.value);
  });
  const handlePhoneNum = useCallback((e) => {
    setPhoneNum(e.target.value);
  });
  const handleMailing = useCallback((e) => {
    setGetEmail(Number(e));
  });
  // 새로 수정된 회원정보 등록하는 버튼 함수
  const _saveNewUserInfo = async () => {
    try {
      if (companyName !== "" && tel !== "" && getEmail !== "") {
        const URL = process.env.MASTER_URL + "/api/v2/user?type=info";
        const result = await axios.post(
          URL,
          { companyName: companyName, tel: tel, mb_mailling: getEmail },
          {
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (result.status === 200) {
          alert("회원정보 수정이 완료되었습니다.");
          // 변경하고 나서 데이터 조회해서 가져오기
          userInfo();
        } else {
          alert("회원정보 수정이 실패하였습니다.");
        }
      } else {
        alert("항목을 채워주세요");
      }
    } catch (e) {
      alert("에러 발생");
      console.log("err " + e);
    }
  };

  // 회원정보 수정
  // 접속자 정보를 가져오는 함수
  const userInfo = async () => {
    const res = await getUserInfo();
    setEmail(res.mb_email);
    setName(res.mb_name);
    setCompanyName(res.mb_nick);
    setPhoneNum(res.mb_tel);
    setGetEmail(res.mb_mailling);
  };
  // 토큰을 얻는 함수
  const getToken = async () => {
    const token = await GetCookie("token");
    setToken(token);
  };

  return (
    <>
      <p className="mypage_info_ex_cont">
        {" "}
        회원 정보를 수정하신 후 정보수정 버튼을 눌러주세요.
      </p>
      <table className="mypage_info_table">
        <tbody className="mypage_info_body">
          <tr>
            <th>아이디(이메일)</th>
            <td>
              <input
                name="email"
                placeholder="example@pandaparts.com"
                value={email}
                style={{
                  color: "gray",
                  background: "rgb(238, 238, 238)",
                }}
              />
            </td>
          </tr>
          <tr>
            <th>이름</th>
            <td>
              <input
                name="email"
                placeholder="example@pandaparts.com"
                value={name}
                style={{
                  color: "gray",
                  background: "rgb(238, 238, 238)",
                }}
              />
            </td>
          </tr>
          <tr>
            <th>회사명</th>
            <td>
              <input value={companyName} onChange={handleCompanyName} />
            </td>
          </tr>
          <tr>
            <th>연락처</th>
            <td>
              <input value={tel} placeholder="" onChange={handlePhoneNum} />
            </td>
          </tr>
          <tr>
            <th>정보 이메일 수신</th>
            <td>
              <RadioGroup value={getEmail} onChange={handleMailing}>
                <Radio value={1}>수신</Radio>
                <Radio value={0}>미수신</Radio>
              </RadioGroup>
            </td>
          </tr>
        </tbody>
      </table>
      <button className="mypage_info_register" onClick={_saveNewUserInfo}>
        회원정보 수정
      </button>
    </>
  );
}

export default MemberInfo;
