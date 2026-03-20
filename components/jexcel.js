import React, { useRef, useState, useEffect } from "react";
import { useRouter } from "next/router";
import jspreadsheet from "jspreadsheet-ce";
import "../node_modules/jexcel/dist/jexcel.css";
import { Box, Button, filter, Radio, RadioGroup } from "@chakra-ui/react";
import { GetCookie } from "../provider/common";
import { isLoginCheck } from "../provider/auth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faRedo,
  faUndo,
  faPlus,
  faMinus,
} from "@fortawesome/free-solid-svg-icons";
import $ from "jquery";

export default function Jexcel({
  isAgree,
  user,
  type,
  isLogin,
  addEstimateCnt,
}) {
  const [hide, setHide] = useState(1);
  const [combine, setCombine] = useState(1);
  const router = useRouter();
  const { query } = router;

  const jRef = useRef(null);
  const options = {
    data: [[query.it_name, query.manufacturer, query.stock]],
    columns: [
      { type: "text", title: "*제조사 부품번호", width: 235 },
      { type: "text", title: "*제조사", width: 235 },
      { type: "text", title: "*견적수량", width: 235, class: "jexcel_price" },
      { type: "text", title: "희망가격", width: 235 },
    ],
    style: {
      A: "background-color: orange;",
      C: "background-color: orange;",
    },
    minDimensions: [4, 10],
  };

  useEffect(() => {
    if (!jRef.current.jspreadsheet) {
      const updateOptions = {
        ...options,
        contextMenu: () => false, // 우클릭 메뉴 제거
      };
      jspreadsheet(jRef.current, updateOptions);
    }

    const addClassToCells = () => {
      const rows = jRef.current.querySelectorAll(".jexcel_content tbody tr");
      rows.forEach((row) => {
        const cells = row.querySelectorAll("td");
        if (cells[3]) cells[3].classList.add("jexcel_count");
        if (cells[4]) cells[4].classList.add("jexcel_price");
      });
    };

    const restrictInput = (e) => {
      const specialCharacter =
        /[\s\{\}\[\]\/?.,;:|\)*~`!^\_+<>@\#$%&\\\=\(\'\"]/g;
      const character = /[a-z|ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g;
      const response = e.target;

      if (specialCharacter.test(response.value)) {
        response.value = response.value.replace(specialCharacter, "");
        alert("특수문자는 입력할 수 없습니다.");
      } else if (character.test(response.value)) {
        response.value = response.value.replace(character, "");
        alert("문자는 입력할 수 없습니다.");
      }
    };
    addClassToCells();
    const priceCells = jRef.current.querySelectorAll(".jexcel_price");
    const countCells = jRef.current.querySelectorAll(".jexcel_count");

    priceCells.forEach((cell) => {
      cell.addEventListener("keyup", restrictInput);
    });
    countCells.forEach((cell) => {
      cell.addEventListener("keyup", restrictInput);
    });
    return () => {
      priceCells.forEach((cell) => {
        cell.removeEventListener("keyup", restrictInput);
      });
      countCells.forEach((cell) => {
        cell.removeEventListener("keyup", restrictInput);
      });
    };
  }, [options]);

  // 행추가
  const addRow = () => {
    jRef.current.jexcel.insertRow();
  };
  // 행삭제
  const removeRow = () => {
    jRef.current.jexcel.deleteRow();
  };
  // 앞전으로
  const redo = () => {
    jRef.current.jexcel.redo();
  };
  // 이전으로
  const undo = () => {
    jRef.current.jexcel.undo();
  };

  // 견적등록
  const _handleGetdata = async () => {
    setHide(0);
    const axios = require("axios").default;

    // 배열로 된 데이터를 서버에 맞게 객체로 변환
    const datas = jRef.current.jspreadsheet.getData().map((arr) => {
      let obj = {};
      obj["partnumber"] = arr[0];
      obj["manufacturer"] = arr[1];
      obj["quantity"] = arr[2];
      // 희밍가격이 없는 경우 null 값 추가
      obj["target_price"] = arr[3] === "" ? null : arr[3];
      return obj;
    });

    // 비로그인으로 들어왔을때, 요청자 이름과, 이메일을 필수항목으로 입력하도록 하기
    if (
      user.user_name == "" ||
      user.user_name == null ||
      user.user_name == undefined
    ) {
      alert("요청자 이름은 필수 항목입니다");
      setHide(1);
      return;
    }
    if (
      user.writer_email == "" ||
      user.writer_email == null ||
      user.writer_email == undefined
    ) {
      alert("이메일은 필수 항목입니다");
      setHide(1);
      return;
    }
    if (
      user.user_tel == "" ||
      user.user_tel == null ||
      user.user_tel == undefined ||
      user.user_tel == " "
    ) {
      alert("전화번호는 필수 항목입니다");
      setHide(1);
      return;
    }
    if (user.user_tel.length < 8) {
      alert("전화번호는 최소 8자 이상 입니다.");
      setHide(1);
      return;
    }
    if (isAgree == 0) {
      alert("개인정보 취급방침에 동의해주세요");
      setHide(1);
      return;
    }

    // 제조사부품번호가 없는 것은 미리 필더링해서 없애기
    const filteredData = datas.filter((e) => {
      //견적등록 견적수량이 ,(콤마) 입력됐을 때 콤마가 프론트에서 제거되어 계산
      //견적 엑셀 등록의 경우 콤마가 자동적으로 계산되기 때문에, 견적등록 프론트에서 계산되도록 한다.
      // 또한 콤마의 개수에 상관 없이, 모든 콤마는 제거된다 (어떤 금액이건 콤마로 인한 오류는 발생하지 않는다.)
      let comma = /,/gi;
      // 금액의 경우, $나 ₩같은 돈 단위가 붙어서 데이터로 전송되는 것을 방지하기 위해서,
      // 자동적으로 제외하도록 할 수 있다.
      // 그 후에, 기타 단위들을 추가할 땐 하단의 [] 속에 하나씩 단위 표기를 추가하면 된다.
      let specialCharRegex = /[$₩,]/g;
      e.quantity = e.quantity.replace(comma, "");
      if (e.target_price != null) {
        e.target_price = Number(e.target_price.replace(specialCharRegex, ""));
      }
      return (
        e.partnumber !== null &&
        e.partnumber !== undefined &&
        e.partnumber !== ""
      );
    });

    // 제조사 부품번호 및 견적수량 항목을 입력했는지 유효값 검사
    if (filteredData.length == 0) {
      alert("제조사 부품번호을 입력해주세요");
      setHide(1);
      return;
    }
    for (let e of filteredData) {
      if (e.partnumber == null || e.partnumber == "") {
        alert("제조사 부품번호을 입력해주세요");
        setHide(1);
        return;
      }
      if (e.manufacturer == null || e.manufacturer == "") {
        alert("제조사를 입력해주세요");
        setHide(1);
        return;
      }
      if (e.quantity == null || e.quantity == "") {
        alert("견적수량을 입력해주세요");
        setHide(1);
        return;
      }

      // 견적수량에 금액단위가 들어가는 위험 체크
      // 이는 금액을 견적수량에 금액을 잘못 넣었다는 것을
      // 사용자에게 인지시키기 위한 경고창
      const quantityStr = e.quantity.toString();
      if (/[^0-9]/.test(quantityStr)) {
        alert("견적수량에는 특수문자를 입력할 수 없습니다.");
        setHide(1);
        return;
      }
    }

    const body = {
      writer_email: user.writer_email,
      user_name: user.user_name,
      user_tel: user.user_tel,
      user_company: user.user_company ?? null,
      // es_auto 와 상관없이 견적 매칭은 자동으로 되나 master 에서 es_auto가 Y 이면 판다봇, es_auto 가 N 이면 컴바인봇으로 판단한다
      es_auto: type === "manual" ? "N" : "Y",
      admin_es: "N",
      combine: type === "manual" ? "Y" : "N",
      items: filteredData,
      distributor: [
        "digikey",
        "arrow",
        "mouser",
        "onechip",
        "corestaff",
        "oemsecret",
        "dfrobot",
      ],
    };

    try {
      const URL = process.env.PANDA_API_URL + "/api/estimate";
      const result = await axios.post(URL, body, {
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${await GetCookie("token")}`,
        },
      });

      if (result.data.status === 201) {
        addEstimateCnt();
        setHide(1);

        if ((await isLoginCheck()) == true) {
          window.location.href = `/estimate/done?es_id=${Number(
            result.data.data.es_id
          )}`;
        } else {
          window.location.href = `/`;
        }
        return;
      } else {
        alert("견적요청 등록에 실패하였습니다.");
      }
    } catch (e) {
      alert("견적요청 등록에 실패하였습니다.");
    }
    setHide(1);
    return;
  };

  return (
    <>
      <Box>
        <Box className="quote_request_option_btns">
          <Box className="quote_request_option_keys">
            <Button
              className="quote_request_option_key"
              backgroundColor="#265A88!important"
              onClick={undo}
              height="40px!important"
            >
              <FontAwesomeIcon
                icon={faUndo}
                fontSize="20px!important"
                size="xs"
                color="white"
              />
            </Button>
            <Button
              className="quote_request_option_key"
              backgroundColor="#265A88!important"
              onClick={redo}
              height="40px!important"
            >
              <FontAwesomeIcon
                icon={faRedo}
                fontSize="5px!important"
                size="xs"
                color="white"
              />
            </Button>
            <Button
              className="quote_request_option_key"
              backgroundColor="#3CB2D6!important"
              onClick={addRow}
              height="40px!important"
            >
              <FontAwesomeIcon
                icon={faPlus}
                fontSize="5px!important"
                size="xs"
                color="white"
              />
            </Button>

            <Button
              className="quote_request_option_key"
              backgroundColor="#3CB2D6!important"
              onClick={removeRow}
              height="40px!important"
            >
              <FontAwesomeIcon
                icon={faMinus}
                fontSize="5px!important"
                size="xs"
                color="white"
              />
            </Button>
          </Box>
          <Box>
            {Object.keys(query).includes("type") ? (
              <RadioGroup onChange={setCombine} defaultValue="1">
                <Radio marginRight="20px" value="1">
                  재고우선
                </Radio>
                <Radio value="2">가격우선</Radio>
              </RadioGroup>
            ) : (
              ""
            )}
          </Box>
        </Box>
        <Box textAlign="center">
          <div ref={jRef} />
          {hide == 1 ? (
            <Button
              margin="20px 0px"
              onClick={() => _handleGetdata()}
              className="quote_request_option_key"
              width="200px"
            >
              견적요청
            </Button>
          ) : (
            <Box margin="20px 0px" width="200px" height="60px" />
          )}
        </Box>
      </Box>
    </>
  );
}
