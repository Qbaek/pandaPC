import React, { useRef, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import jspreadsheet from "jspreadsheet-ce";
import "../node_modules/jexcel/dist/jexcel.css";
import { Box, Button, Text } from "@chakra-ui/react";
import { GetCookie } from "../provider/common";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faRedo,
  faUndo,
  faPlus,
  faMinus,
} from "@fortawesome/free-solid-svg-icons";
import styles from "../styles/pages/seller/inventory_upload.module.css";
export default function InventoryJexcel({ event }) {
  const router = useRouter();
  const { query } = router;
  const jRef = useRef(null);
  const hiddenFileInput = useRef(null);
  const options = {
    data: [[query.it_name, query.manufacturer, query.stock]],
    columns: [
      { type: "text", title: "*부품번호", width: 322 },
      { type: "text", title: "*제조사", width: 172 },
      { type: "text", title: "*재고수량", width: 102 },
      { type: "text", title: "제조년", width: 152 },
      { type: "text", title: "패키징", width: 152 },
      { type: "text", title: "가격", width: 122 },
      { type: "text", title: "메모", width: 100 },
    ],
    style: {
      A: "background-color: orange;",
      C: "background-color: orange;",
    },
    minDimensions: [3, 13],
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
        if (cells[6]) cells[6].classList.add("jexcel_price");
      });
    };
    const restrictInput = (e) => {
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
  // 앞으로 되돌리기
  const redo = () => {
    jRef.current.jexcel.redo();
  };
  // 이전으로
  const undo = () => {
    jRef.current.jexcel.undo();
  };
  // 배열로 된 데이터를 서버에 맞게 객체로 변환
  const _handleGetInventory = async () => {
    const axios = require("axios").default;
    const token = await GetCookie("token");
    const datas = jRef.current.jspreadsheet.getData().map((arr) => {
      let obj = {};
      obj["partname"] = arr[0];
      obj["manufacturer"] = arr[1];
      obj["stock"] = arr[2];
      obj["itmobileskin"] = arr[3];
      obj["itskin"] = arr[4];
      obj["itprice"] = arr[5];
      obj["itsellemail"] = arr[6];
      return obj;
    });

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
      e.stock = Number(e.stock.replace(comma, ""));
      if (e.itprice != null) {
        e.itprice = Number(e.itprice.replace(specialCharRegex, ""));
      }
      return (
        e.partname !== null && e.partname !== undefined && e.partname !== ""
      );
    });

    // 제조사 부품번호 및 견적수량 항목을 입력했는지 유효값 검사
    if (filteredData.length == 0) {
      alert("부품번호를 입력해주세요");
      return;
    }
    for (let e of filteredData) {
      if (e.partname == null || e.partname == "") {
        alert("부품번호를 입력해주세요");
        return;
      }
      if (e.manufacturer == null || e.manufacturer == "") {
        alert("제조사를 입력해주세요");
        return;
      }
      if (e.stock == null || e.stock == "") {
        alert("재고수량을 입력해주세요");
        return;
      }

      //재고수량에 금액단위가 들어가는 위험 체크
      //이는 금액을 재고수량에 잘못 넣었다는 것을
      //사용자에게 인지시키기 위한 경고창
      const stockStr = e.stock;
      if (isNaN(stockStr)) {
        alert("재고수량에는 특수문자를 입력할 수 없습니다.");
        return;
      }
      if (isNaN(e.itprice)) {
        alert("가격에는 특수문자를 입력할 수 없습니다.");
        return;
      }
    }

    const body = {
      token: token,
      item: filteredData,
    };

    try {
      const URL = process.env.PANDA_API_URL + "/api/mall/registerSellerData";
      const result = await axios.post(URL, body, {
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${await GetCookie("token")}`,
        },
      });
      if (result.data.status === 200) {
        alert("재고등록이 완료되었습니다.");
        setTimeout(function () {
          location.reload();
        }, 1000);
        return;
      } else {
        alert("재고등록에 실패하였습니다.");
      }
    } catch (e) {
      alert("재고등록에 실패하였습니다.");
    }
    return;
  };
  const showAlert = () => {
    return new Promise((resolve) => {
      alert("엑셀파일(.xls, .xlsx, .csv)로 업로드 해주세요.");
      resolve();
    });
  };

  const handleClick = async () => {
    await showAlert();
    hiddenFileInput.current.click();
  };
  //  엑셀(탬플릿) 업로드 시작
  const handleChange = (event) => {
    const [file] = [event.target.files[0]];
    uploadExcelFile(file);
    hiddenFileInput.current.value = "";
  };
  return (
    <>
      <Box>
        <Box className={styles.quote_request_option_btns}>
          <Box className={styles.quote_request_option_keys}>
            <Button colorScheme="red" height="40px" onClick={undo}>
              <FontAwesomeIcon
                icon={faUndo}
                fontSize="20px!important"
                size="xs"
                color="white"
              />
            </Button>
            <Button colorScheme="red" height="40px" onClick={redo}>
              <FontAwesomeIcon
                icon={faRedo}
                fontSize="5px!important"
                size="xs"
                color="white"
              />
            </Button>
            <Button colorScheme="blue" height="40px" onClick={addRow}>
              <FontAwesomeIcon
                icon={faPlus}
                fontSize="5px!important"
                size="xs"
                color="white"
              />
            </Button>
            <Button colorScheme="blue" height="40px" onClick={removeRow}>
              <FontAwesomeIcon
                icon={faMinus}
                fontSize="5px!important"
                size="xs"
                color="white"
              />
            </Button>
          </Box>
          <Box>
            <Link
              href={
                process.env.PANDA_API_URL +
                `/api/mall/downloadSellerTemplateSample`
              }
              passHref
            >
              <Button as="a" colorScheme="red" height="40px" marginLeft="8px">
                템플릿 다운로드
              </Button>
            </Link>
            <Button
              onClick={handleClick}
              colorScheme="red"
              height="40px"
              marginLeft="8px"
            >
              파일 업로드
            </Button>
            <input
              type="file"
              accept=".xlsx, .xls"
              ref={hiddenFileInput}
              onChange={handleChange}
              style={{ display: "none" }}
            />
          </Box>
        </Box>

        <Box className={styles.inventory_grid_wrapper}>
          <div ref={jRef} style={{ width: "100%" }} />
        </Box>
        <Box className={styles.inventory_grid_area}>
          <Button
            className={styles.inventory_grid_button}
            onClick={() => _handleGetInventory()}
            colorScheme="red"
            width="200px"
            height="45px"
          >
            재고등록
          </Button>
        </Box>
      </Box>
    </>
  );
}
