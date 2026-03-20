import React, { useRef, useState, useEffect } from "react";
import { useRouter } from "next/router";
import jspreadsheet from "jspreadsheet-ce";
import "../../node_modules/jexcel/dist/jexcel.css";
import { Box, Button, filter, Radio, RadioGroup } from "@chakra-ui/react";
import { GetCookie } from "../../provider/common";
import { isLoginCheck } from "../../provider/auth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faRedo,
  faUndo,
  faPlus,
  faMinus,
} from "@fortawesome/free-solid-svg-icons";

export default function Jexcel({
  isAgree,
  user,
  type,
  isLogin,
  addEstimateCnt,
  partNumberName,
}) {
  const [hide, setHide] = useState(1);
  const [combine, setCombine] = useState(1);
  const router = useRouter();
  const [routerName, setRouterName] = useState(partNumberName);
  const { query } = router;

  const jRef = useRef(null);
  const options = {
    data: [[query.it_name, query.manufacturer, query.stock]],
    columns: [
      { type: "text", title: "*Part Number", width: 235 },
      { type: "text", title: "*Brand", width: 235 },
      { type: "text", title: "*Quantity", width: 235 },
      { type: "text", title: "Target Price", width: 235 },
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
    // http://127.0.0.1:8080/en/estimate/request?type=manual&ts1234
    // partNumberName이 유효하고, A1 셀이 비어있는 경우에는 ts1234 값을 설정
    if (partNumberName) {
      const currentValue = jRef.current?.jexcel?.getValue("A1");
      if (!currentValue) {
        jRef.current.jexcel.setValue("A1", partNumberName);
      }
    }
  }, [options, partNumberName]);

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
      alert("Requester name is a required field.");
      setHide(1);
      return;
    }
    if (
      user.writer_email == "" ||
      user.writer_email == null ||
      user.writer_email == undefined
    ) {
      alert("Email is a required field.");
      setHide(1);
      return;
    }
    if (
      user.user_tel == "" ||
      user.user_tel == null ||
      user.user_tel == undefined ||
      user.user_tel == " "
    ) {
      alert("Contact Number is a required field.");
      setHide(1);
      return;
    }
    if (user.user_tel.length < 8) {
      alert("The phone number must be at least 8 characters long.");
      setHide(1);
      return;
    }
    if (isAgree == 0) {
      alert("Please agree to the Privacy Policy.");
      setHide(1);
      return;
    }

    // 제조사부품번호가 없는 것은 미리 필더링해서 없애기
    const filteredData = datas.filter((e) => {
      //견적등록 견적수량이 ,(콤마) 입력됐을 때 콤마가 프론트에서 제거되어 계산
      //견적 엑셀 등록의 경우 콤마가 자동적으로 계산되기 때문에, 견적등록 프론트에서 계산되도록 한다.
      // 또한 콤마의 개수에 상관 없이, 모든 콤마는 제거된다 (어떤 금액이건 콤마로 인한 오류는 발생하지 않는다.)
      let comma = /,/gi;
      e.quantity = e.quantity.replace(comma, "");
      return (
        e.partnumber !== null &&
        e.partnumber !== undefined &&
        e.partnumber !== ""
      );
    });

    // 제조사 부품번호 및 견적수량 항목을 입력했는지 유효값 검사
    if (filteredData.length == 0) {
      alert("Please enter the Part Number.");
      setHide(1);
      return;
    }
    for (let e of filteredData) {
      if (e.partnumber == null || e.partnumber == "") {
        alert("Please enter the Part Number.");
        setHide(1);
        return;
      }
      if (e.manufacturer == null || e.manufacturer == "") {
        alert("Please enter Brand.");
        setHide(1);
        return;
      }
      if (e.quantity == null || e.quantity == "") {
        alert("Please enter Quantity.");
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
        alert("Quotation request has been successfully submitted.");
        addEstimateCnt();
        setHide(1);

        if ((await isLoginCheck()) == true) {
          window.location.href = `/en/estimate/done?es_id=${Number(
            result.data.data.es_id
          )}`;
        } else {
          window.location.href = `/en`;
        }
        return;
      } else {
        alert("Failed to submit the quotation request.");
      }
    } catch (e) {
      alert("Failed to submit the quotation request.");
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
                <Radio value="1">Only MFR Original</Radio>
                <Radio marginLeft="20px" value="2">
                  Accept Lead Time
                </Radio>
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
              onClick={() => _handleGetdata()}
              className="quote_request_ask_btn"
            >
              Submit RFQ
            </Button>
          ) : (
            <Box margin="20px 0px" width="200px" height="60px" />
          )}
        </Box>
      </Box>
    </>
  );
}
