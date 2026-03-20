import { Box, Input, Link, Flex, Button } from "@chakra-ui/react";
import React, { useState, useEffect, useCallback } from "react";
import BaseLayout from "../../components/base_layout";
import { GetCookie } from "../../provider/common";
import { useRouter } from "next/router";
import Swal from "sweetalert2";
const axios = require("axios").default;

export default function Home() {
  //판매자명
  const [sellerName, setSellerName] = useState("");
  //판매자 회사명
  const [companyName, setCompanyName] = useState("");
  //업체주소지
  const [companyAddress, setCompanyAddress] = useState("");
  // 연락처
  const [companyNumber, setCompanyNumber] = useState("");
  // 이메일
  const [companyMail, setCompanyMail] = useState("");
  // 선택
  const [manufacture, setManufacture] = useState("제조사");
  // Mb_id
  const [mb_no, setMb_no] = useState("");
  // Mb_id
  const [isAgree, setIsAgree] = useState(false);

  const router = useRouter();

  const checkApproved = async () => {
    const approvedApi = process.env.PANDA_API_URL + "/api/auth/decode";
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
    // 초기에 이메일 정보와 사용자명은 그대로 가져오자
    // email 추가
    setSellerName(approvedRes.data.payload.mb_name);
    // 업 추가
    setCompanyMail(approvedRes.data.payload.mb_id);
    // mb_no 추가
    setMb_no(approvedRes.data.payload.mb_no);
  };

  //업체 담당자명
  const handleCompanyName = useCallback((e) => {
    setSellerName(e.target.value);
  });

  //회사명
  const handleCompanyName2 = useCallback((e) => {
    setCompanyName(e.target.value);
  });

  //업체주소지
  const handleCompanyAddress = useCallback((e) => {
    setCompanyAddress(e.target.value);
  });

  //연락처
  const handleCompanyNumber = useCallback((e) => {
    setCompanyNumber(e.target.value);
  });

  //이메일
  const handleCompanyMail = useCallback((e) => {
    setCompanyMail(e.target.value);
  });

  // 제조사 유통사 선택
  const handleManufacture = useCallback((e) => {
    setManufacture(e.target.value);
  });

  // 연락처 문자 체크
  const handleNumberCheck = useCallback((e) => {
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

  // 연락처 문자 체크
  const handleAgree = useCallback((e) => {
    setIsAgree(e.target.checked);
  });

  useEffect(() => {
    checkApproved();
  }, []);

  const GoToIndex = () => {
    router.push("/");
  };

  const sendEmail = async () => {
    const axios = require("axios").default;

    if (sellerName === undefined || sellerName === "" || sellerName === null) {
      Swal.fire({
        icon: "error",
        title: "판매자명을 입력해주세요.",
      });
      return;
    }

    if (
      companyName === undefined ||
      companyName === "" ||
      companyName === null
    ) {
      Swal.fire({
        icon: "error",
        title: "회사명을 입력해주세요.",
      });
      return;
    }

    if (
      companyAddress === undefined ||
      companyAddress === "" ||
      companyAddress === null
    ) {
      Swal.fire({
        icon: "error",
        title: "판매자 주소지를 입력해주세요.",
      });
      return;
    }
    if (
      companyNumber === undefined ||
      companyNumber === "" ||
      companyNumber === null
    ) {
      Swal.fire({
        icon: "error",
        title: "판매자 연락처를 입력해주세요.",
      });
      return;
    }
    if (
      companyMail === undefined ||
      companyMail === "" ||
      companyMail === null
    ) {
      Swal.fire({
        icon: "error",
        title: "판매자이메일을 입력해주세요.",
      });
      return;
    }

    if (isAgree === false) {
      Swal.fire({
        icon: "error",
        title: "개인정보동의에 체크해주세요.",
      });
      return;
    }
    let body = {
      mb_no: mb_no,
      name: sellerName,
      company_name: companyName,
      address: companyAddress,
      email: companyMail,
      phone: companyNumber,
      type: manufacture,
    };

    try {
      const res = await axios.post(
        process.env.PANDA_API_URL + `/api/user/seller/register`,
        body,
        {
          headers: { Authorization: "Bearer " + (await GetCookie("token")) },
        }
      );

      if (res.data.status === 200) {
        Swal.fire({
          icon: "success",
          title: res.data.msg,
        });
        setTimeout(function () {
          GoToIndex();
        }, 2000);
      } else if (res.data.status === 409) {
        Swal.fire({
          icon: "fail",
          title: res.data.msg,
        });
      } else {
        Swal.fire({
          icon: "fail",
          title: "등록에 실패하였습니다.",
        });
      }
    } catch (e) {
      Swal.fire({
        icon: "fail",
        title: "등록에 실패였습니다.",
      });
      console.log(e);
    }
  };

  return (
    <BaseLayout>
      <Box className="register_page">
        <Box
          className="center sign"
          backgroundColor="white"
          display="block"
          width="65%"
          height="1110px"
          maxWidth="980px"
          margin="0 auto"
          padding="58px 90px 50px"
        >
          <Flex
            color="white"
            templateRows="repeat(2, 1fr)"
            templateColumns="repeat(5, 1fr)"
            gap={4}
          >
            <Box className="write-background" width="100%">
              <Box className="write-text" fontWeight="normal">
                재고등록은 판매자가 <br />
                영업은 판다파츠가
                <span
                  style={{
                    fontSize: "15px",
                    display: "block",
                    margin: "15px 0 25px",
                    lineHeight: "1.5",
                  }}
                >
                  판다파츠는 판매자의 전자부품 과잉, 잉여 재고정보를
                  <br />
                  공유하고 거래하는 마켓플레이스 서비스를 진행합니다. <br />
                  판매자로 가입하고 새로운 바이어를 만나보세요. <br />
                  (신청하시면 24시간내 연락드립니다.){" "}
                </span>
              </Box>

              <Box width="100%" mb="50px">
                <div
                  style={{
                    fontSize: "24px",
                    color: "#000",
                    textAlign: "center",
                    padding: "35px 0 50px",
                  }}
                >
                  판매자 신청서
                </div>
                <Input
                  display="block"
                  margin="0 auto 20px"
                  paddingLeft="5px"
                  border="none !important"
                  maxWidth="400px"
                  borderBottom="1px solid #333 !important"
                  borderRadius="0 !important"
                  className="write-subject"
                  placeholder="판매자명을 입력해 주세요"
                  value={sellerName}
                  onChange={handleCompanyName}
                />
                <Input
                  display="block"
                  margin="0 auto 20px"
                  paddingLeft="5px"
                  border="none !important"
                  maxWidth="400px"
                  borderBottom="1px solid #333 !important"
                  borderRadius="0 !important"
                  className="write-subject"
                  placeholder="회사명을 입력해 주세요"
                  value={companyName}
                  onChange={handleCompanyName2}
                />
                <Input
                  display="block"
                  margin="0 auto 20px"
                  paddingLeft="5px"
                  border="none !important"
                  maxWidth="400px"
                  borderBottom="1px solid #333 !important"
                  borderRadius="0 !important"
                  className="write-subject"
                  placeholder="판매자 주소지를 입력해 주세요"
                  value={companyAddress}
                  onChange={handleCompanyAddress}
                />
                <Input
                  display="block"
                  margin="0 auto 20px"
                  paddingLeft="5px"
                  border="none !important"
                  maxWidth="400px"
                  borderBottom="1px solid #333 !important"
                  borderRadius="0 !important"
                  className="write-subject"
                  placeholder="판매자 연락처를 입력해 주세요"
                  onKeyUp={handleNumberCheck}
                  value={companyNumber}
                  onChange={handleCompanyNumber}
                />
                <Input
                  display="block"
                  margin="0 auto 20px"
                  paddingLeft="5px"
                  border="none !important"
                  maxWidth="400px"
                  borderBottom="1px solid #333 !important"
                  borderRadius="0 !important"
                  className="write-subject"
                  placeholder="판매자 이메일을 입력해 주세요"
                  value={companyMail}
                  onChange={handleCompanyMail}
                />
                <div
                  style={{
                    display: "flex",
                    color: "#333",
                    fontSize: "15px;",
                    width: "90%",
                    maxWidth: "400px",
                    margin: "0 auto",
                  }}
                >
                  <h3
                    style={{
                      fontSize: "15px;",
                      display: "block",
                      margin: "12px 0",
                    }}
                  >
                    업종
                  </h3>
                  <select
                    style={{
                      border: "1px solid #333",
                      width: "70%",
                      marginLeft: "20px",
                    }}
                    name="manufacture"
                    value={manufacture}
                    onChange={handleManufacture}
                  >
                    <option value="제조사">제조사</option>
                    <option value="유통사">유통사</option>
                  </select>
                </div>
                <div className="write-input_agree">
                  <h3>개인정보 수집/이용 동의</h3>
                  <div className="write-input_agree_ex">
                    <input
                      type="checkbox"
                      value={isAgree}
                      onChange={handleAgree}
                    />
                    <label>
                      신청하시면 판다파츠의 서비스 약관 및{" "}
                      <Link href="/board/home?status=privacy" isExternal>
                        개인정보 보호정책
                      </Link>
                      에 동의하는 것으로 간주됩니다.{" "}
                    </label>
                  </div>
                </div>
              </Box>

              <Button
                display="block"
                backgroundColor="#E53E3E !important"
                fontSize="20px"
                maxWidth="400px"
                height="40px"
                className="write-register-btn"
                onClick={() => sendEmail()}
              >
                등 록
              </Button>
              <Button
                display="block"
                backgroundColor="#2D2D2D !important"
                fontSize="20px"
                maxWidth="400px"
                height="40px"
                className="next-register-btn"
                onClick={GoToIndex}
                marginTop="10px"
              >
                다음에 하기
              </Button>
            </Box>
          </Flex>
        </Box>
        <Box className="bg_register"></Box>
      </Box>
    </BaseLayout>
  );
}
