import {
  Box,
  Text,
  Tbody,
  Tr,
  Thead,
  Th,
  Td,
  Table,
  Input,
  Select,
  Button,
  Checkbox,
  Radio,
  RadioGroup,
  Menu,
  MenuList,
  MenuButton,
  MenuItem,
} from "@chakra-ui/react";
import Link from "next/link";
import BaseLayout from "../../components/base_layout";
import React, { useCallback, useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { isMemberCheck } from "../../provider/auth";
import { GetCookie } from "../../provider/common";
import Pagination from "react-js-pagination";
import QuoteTabs from "../../components/tab/quoteTabs";
import styles from "../../styles/pages/seller/inventory_data_admin.module.css";

export default function InventoryUpload() {
  const axios = require("axios").default;
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [offset, setOffset] = useState(30);
  const [totalCount, setTotalCount] = useState("");
  const [data, setData] = useState("");
  const [keyword, setKeyword] = useState("");
  const [condition, setCondition] = useState("it_name");

  // all check 상태
  const [allChecked, setAllChecked] = useState(false);
  // API 연동시에 넣는 객체
  const [checkedItems, setCheckedItems] = useState([]);
  // 체크박스 상태를 저장하는 객체
  const [checkedState, setCheckedState] = useState({});
  // 제품명,제조사,재고수량 값을 넣고 저장시에 변경되는 객체
  const [itemDetails, setItemDetails] = useState({});
  // 승인 여부 상태값
  const [approved, setApproved] = useState(false);
  const [unapproved, setUnapproved] = useState(false);
  // 노출 여부 상태값
  const [exposed, setExposed] = useState(false);
  const [unexposed, setUnexposed] = useState(false);

  useEffect(() => {
    isMemberCheck();
    getInventorData();
  }, [page]);

  // 일괄 미노출 노출 사용 공통 함수
  const bulkUpdateExposure = async (isExposed) => {
    // 1) 새로운 체크 상태를 로컬 변수에 만듦
    const newCheckedState = {};
    data.forEach((item) => {
      newCheckedState[item.it_id] = true;
    });

    // 2) itemDetails에서 노출여부를 N으로 업데이트
    const updatedDetails = { ...itemDetails };
    data.forEach((item) => {
      updatedDetails[item.it_id] = {
        ...updatedDetails[item.it_id],
        it_is_visual: isExposed,
      };
    });

    // 3) 최종 데이터 준비
    const selected = Object.keys(newCheckedState).map((id) => ({
      id,
      it_id: Number(id),
      it_name: updatedDetails[id].it_name,
      it_brand: updatedDetails[id].it_brand,
      it_stock_qty: Number(updatedDetails[id].it_stock_qty),
      it_skin: updatedDetails[id].it_skin,
      it_mobile_skin: updatedDetails[id].it_mobile_skin,
      it_price: Number(updatedDetails[id].it_price),
      it_sell_email: updatedDetails[id].it_sell_email,
      it_is_visual: updatedDetails[id].it_is_visual,
      channeling2: updatedDetails[id].channeling2,
    }));
    return selected;
  };

  // 일괄 노출
  const bulkExposeCurrentPage = async () => {
    try {
      // 파라미터 노출
      const selected = await bulkUpdateExposure("Y");
      if ((await findNotApproved(selected)) === true) {
        alert("승인된 재고만 노출할수 있습니다.");
        return;
      }

      if (confirm("현재 페이지의 모든 재고를 노출하시겠습니까?") !== true) {
        return;
      }

      const url =
        process.env.PANDA_API_URL + "/api/mall/changeMarketPlaceWithSeller";
      const res = await axios.post(url, selected, {
        headers: {
          "content-type": "application/json",
          Authorization: "Bearer " + (await GetCookie("token")),
        },
      });

      if (res.data.status === 200) {
        alert("현재 페이지 재고들이 모두 노출 되었습니다.");
        getInventorData();
      } else {
        alert(
          "현재 페이지 재고들이 모두 노출 되지 않았습니다. 다시 시도해주세요."
        );
      }
    } catch (e) {
      console.error(e);
      alert("현재 페이지 재고들이 모두 노출에 실패하였습니다.");
    }
  };

  // 일괄 미노출
  const bulkUnexposeCurrentPage = async () => {
    try {
      if (confirm("현재 페이지의 모든 재고를 미노출하시겠습니까?") !== true) {
        return;
      }

      // 일괄 노출/미노출 함수 호출
      const selected = await bulkUpdateExposure("N");

      const url =
        process.env.PANDA_API_URL + "/api/mall/changeMarketPlaceWithSeller";
      const res = await axios.post(url, selected, {
        headers: {
          "content-type": "application/json",
          Authorization: "Bearer " + (await GetCookie("token")),
        },
      });

      if (res.data.status === 200) {
        alert("현재 페이지 재고들이 모두 미노출 되었습니다.");
        getInventorData();
      } else {
        alert(
          "현재 페이지 재고들이 모두 미노출 되지 않았습니다. 다시 시도해주세요."
        );
      }
    } catch (e) {
      console.error(e);
      alert("현재 페이지 재고들이 모두 미노출에 실패하였습니다.");
    }
  };

  // 천단위 숫자 포멧팅
  const formatNumber = (num) => {
    if (num === null || num === undefined) return "";
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  // 입력 값 변경 핸들러
  const handleInputChange = async (id, field, value) => {
    // 컴마 숫자가 입력된것을 제외하고 집어 넣는다.
    if (field === "it_price" || field === "it_stock_qty") {
      // 컴마를 제거한 숫자 형태로 저장
      const numericValue = value.replace(/,/g, "");
      setItemDetails((prev) => ({
        ...prev,
        [id]: { ...prev[id], [field]: numericValue },
      }));
    } else {
      setItemDetails((prev) => ({
        ...prev,
        [id]: { ...prev[id], [field]: value },
      }));
    }

    // 입력 값 변경 시 체크박스 체크 처리는 되는데 값이 들어가지 않는 버그가 있다.
    await handleCheckboxChange({ target: { value: id, checked: true } });
  };

  //제품명,제조사,재고수량에 데이터 조회 후 초기값 저장 추후 변경시 API 에 태우기 위함
  const saveInventoryInputData = async (datas) => {
    setItemDetails({});

    const details = {};
    datas.forEach((datum) => {
      details[datum.it_id] = {
        it_name: datum.it_name,
        it_brand: datum.it_brand,
        it_stock_qty: datum.it_stock_qty,
        // package
        it_skin: datum.it_skin,
        // dc
        it_mobile_skin: datum.it_mobile_skin,
        it_price: datum.it_price,
        // 메모
        it_sell_email: datum.it_sell_email,
        // 승인여부
        channeling2: datum.channeling2,
        // 노출여부
        it_is_visual: datum.it_is_visual === 1 ? "Y" : "N",
      };
    });
    setItemDetails(details);
  };

  // 체크되면 값이 변경된다.(전체 체크)
  const handleCheckboxChangeAll = async (event) => {
    const { value, checked } = event.target;
    setAllChecked(checked);
    if (checked) {
      // 전체 선택 로직
      const newCheckedState = {};
      const newCheckedItems = [];
      data.forEach((item) => {
        newCheckedState[item.it_id] = true;
        newCheckedItems.push({
          id: item.it_id.toString(),
          it_id: Number(item.it_id),
          it_name: itemDetails[item.it_id].it_name,
          it_brand: itemDetails[item.it_id].it_brand,
          it_stock_qty: Number(itemDetails[item.it_id].it_stock_qty),
          it_skin: itemDetails[item.it_id].it_skin,
          it_mobile_skin: itemDetails[item.it_id].it_mobile_skin,
          it_price: Number(itemDetails[item.it_id].it_price),
          it_sell_email: itemDetails[item.it_id].it_sell_email,
        });
      });
      setCheckedState(newCheckedState);
      setCheckedItems(newCheckedItems);
    } else {
      // 전체 해제 로직
      setCheckedState({});
      setCheckedItems([]);
    }
  };
  // 체크되면 값이 변경된다.(개별 체크)
  const handleCheckboxChange = async (event) => {
    const { value, checked } = event.target;
    if (checked) {
      //체크상태값 기록
      setCheckedState((prev) => ({ ...prev, [value]: true }));
    } else {
      // 체크 해제되면 체크 박스를 체크박스 객체에서 false 로 변경한다.
      setCheckedState((prev) => ({ ...prev, [value]: false }));
    }
  };
  // 최종 수정되기전에 한바퀴 돌려서 값을 집어 넣는 코드를 짜자
  const finalCheckboxChange = async () => {
    const tempCheckedItems = [];
    // 데이터를 모두 넣는다.
    for (const [key, value] of Object.entries(checkedState)) {
      if (value === true) {
        const body = {
          id: key,
          it_id: Number(key),
          it_name: itemDetails[key].it_name,
          it_brand: itemDetails[key].it_brand,
          it_stock_qty: Number(itemDetails[key].it_stock_qty),
          it_skin: itemDetails[key].it_skin,
          it_mobile_skin: itemDetails[key].it_mobile_skin,
          it_price: Number(itemDetails[key].it_price),
          it_sell_email: itemDetails[key].it_sell_email,
          it_is_visual: itemDetails[key].it_is_visual,
        };
        //체크되면 ID를 배열에 추가
        tempCheckedItems.push(body);
      }
    }
    return tempCheckedItems;
  };
  // 미승인된노출 하려고 하면 true 아니면 false
  const findNotApprovedNExposed = async () => {
    // 데이터를 모두 넣는다.
    for (const [key, value] of Object.entries(checkedState)) {
      if (value === true) {
        // channeling2 가 하나라도 승인이 안되어있으면 false 로 return;
        // channeling2 는 0 이면 미승인 1이면 승인
        // it_is_visual 는 N 이면 실제는 0 미노출 Y 이면 실제는 1 노출
        // 미승인 인데 노출하려고 하면 true
        if (
          itemDetails[key].channeling2 === 0 &&
          itemDetails[key].it_is_visual === "Y"
        ) {
          return true;
        }
      }
    }
    return false;
  };

  const findNotApproved = async (selectedLists) => {
    // 데이터를 모두 넣는다.
    for (const [key, value] of Object.entries(selectedLists)) {
      // channeling2 가 하나라도 승인이 안되어있으면 true 로 return;
      // channeling2 는 0 이면 미승인 1이면 승인
      if (selectedLists[key].channeling2 === 0) {
        return true;
      }
    }
    return false;
  };

  const getInventorData = async () => {
    const inventoryURL =
      process.env.PANDA_API_URL +
      `/api/mall/getMarketPlaceWithSeller?page=${page}&offset=${offset}&keyword=${keyword}&condition=${condition}&exposed=${exposed}&unexposed=${unexposed}&approved=${approved}&unapproved=${unapproved}`;
    const inventoryRes = await axios.get(inventoryURL, {
      headers: {
        "content-type": "application/json",
        Authorization: "Bearer " + (await GetCookie("token")),
      },
    });
    // 체크 초기화
    checkedInit(inventoryRes.data.data);
    // 데이터 조회
    setData(inventoryRes.data.data);
    setTotalCount(inventoryRes.data.data_length);
    saveInventoryInputData(inventoryRes.data.data);
  };

  const checkedInit = async (datas) => {
    const initialState = {};
    datas.forEach((datum) => {
      initialState[datum.it_id] = false; // 모든 체크박스를 false로 초기화
    });
    setCheckedState(initialState);
    // checkedItems 초기화
    setCheckedItems([]);
    // itemDetails 초기화
    setItemDetails({});
    // all check 초기화
    setAllChecked(false);
  };

  const handleEnter = async (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const saveKeyword = async (e) => {
    setKeyword(e.target.value);
  };

  const saveCondition = async (e) => {
    setCondition(e.target.value);
  };

  const handleSearch = async () => {
    router.push(
      `/seller/inventory_data_admin?page=${page}&offset=${offset}&keyword=${keyword}&condition=${condition}&exposed=${exposed}&unexposed=${unexposed}&approved=${approved}&unapproved=${unapproved}`
    );
    setPage(1);
    setKeyword(keyword);
    getInventorData();
  };

  const ChangeOffset = async (e) => {
    setOffset(e.target.value);
    setPage(1);

    const inventoryURL =
      process.env.PANDA_API_URL +
      `/api/mall/getMarketPlaceWithSeller?page=${page}&offset=${e.target.value}&keyword=${keyword}&condition=${condition}&exposed=${exposed}&unexposed=${unexposed}&approved=${approved}&unapproved=${unapproved}`;
    const inventoryRes = await axios.get(inventoryURL, {
      headers: {
        "content-type": "application/json",
        Authorization: "Bearer " + (await GetCookie("token")),
      },
    });
    // 체크 초기화
    checkedInit(inventoryRes.data.data);
    // 데이터 조회
    setData(inventoryRes.data.data);
    setTotalCount(inventoryRes.data.data_length);
  };

  const deleteInventory = async () => {
    try {
      const countTrueValues = (checkedState) => {
        return Object.values(checkedState).reduce((count, value) => {
          return count + (value ? 1 : 0);
        }, 0);
      };
      // 렌더링 시 true 값의 개수를 계산하고 출력
      const trueCount = countTrueValues(checkedState);

      if (trueCount === 0) {
        alert("삭제할 재고를 선택해주세요");
        return;
      }

      if (confirm("선택한 재고를 삭제하시겠습니까?") === true) {
        const deleteInventoryURL =
          process.env.PANDA_API_URL + "/api/mall/deleteMarketPlaceWithSeller";
        const deleteInventoryRes = await axios.post(
          deleteInventoryURL,
          await finalCheckboxChange(),
          {
            headers: {
              "content-type": "application/json",
              Authorization: "Bearer " + (await GetCookie("token")),
            },
          }
        );
        if (deleteInventoryRes.data.status === 200) {
          getInventorData();
          return;
        } else {
          alert("재고가 삭제 되지 않았습니다. 다시 시도해주세요.");
        }
      }
    } catch (e) {
      alert("재고 삭제에 실패하였습니다.");
      console.log(e);
    }
  };

  const modifyInventory = async () => {
    try {
      const countTrueValues = (checkedState) => {
        return Object.values(checkedState).reduce((count, value) => {
          return count + (value ? 1 : 0);
        }, 0);
      };
      // 렌더링 시 true 값의 개수를 계산하고 출력
      const trueCount = countTrueValues(checkedState);

      if (trueCount === 0) {
        alert("수정할 재고를 선택해주세요");
        return;
      }
      // 수정할 재고가 승인이 되었는지 안되었는지 확인해서 안되었다면 수정 불가
      if ((await findNotApprovedNExposed()) === true) {
        alert("승인된 재고만 노출할수 있습니다.");
        return;
      }

      if (confirm("선택한 재고를 수정하시겠습니까?") === true) {
        const modifyInventoryURL =
          process.env.PANDA_API_URL + "/api/mall/changeMarketPlaceWithSeller";
        const modifyInventoryRes = await axios.post(
          modifyInventoryURL,
          await finalCheckboxChange(),
          {
            headers: {
              "content-type": "application/json",
              Authorization: "Bearer " + (await GetCookie("token")),
            },
          }
        );
        if (modifyInventoryRes.data.status === 200) {
          getInventorData();
          return;
        } else {
          alert("재고가 수정 되지 않았습니다. 다시 시도해주세요.");
        }
      }
    } catch (e) {
      alert("재고 수정에 실패하였습니다.");
      console.log(e);
    }
  };

  // 엑셀 전체 다운로드
  const downloadExcel = async () => {
    // 개수가 0개이면 경고창을 띄운다.
    const checkedItemsLength = data.length;

    if (checkedItemsLength === 0) {
      alert("재고를 먼저 등록해주세요.");
      return;
    }
    var inventoryExcelDownURL =
      process.env.PANDA_API_URL + "/api/mall/downloadSellerLists";
    const response = await axios.get(inventoryExcelDownURL, {
      responseType: "blob",
      headers: {
        "content-type": "application/json",
        Authorization: "Bearer " + (await GetCookie("token")),
      },
    });
    // 파일 다운로드를 위한 URL 생성
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "file.xlsx"); // 다운로드 파일 이름 설정
    document.body.appendChild(link);
    link.click();

    // Clean up and remove the link
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  // 현재 페이지 나타내는 함수
  const handlePageChange = (page) => {
    setPage(page);
  };

  const hanldeButtonBoxChange = (status) => {
    if (status === "all") {
      setApproved(false);
      setUnapproved(false);
      setExposed(false);
      setUnexposed(false);
    }
    if (status === "approval") {
      setApproved(true);
      setUnapproved(false);
      setExposed(false);
      setUnexposed(false);
    }
    if (status === "unapproval") {
      setApproved(false);
      setUnapproved(true);
      setExposed(false);
      setUnexposed(false);
    }
    if (status === "exposed") {
      setApproved(false);
      setUnapproved(false);
      setExposed(true);
      setUnexposed(false);
    }
    if (status === "unexposed") {
      setApproved(false);
      setUnapproved(false);
      setExposed(false);
      setUnexposed(true);
    }
  };

  return (
    <BaseLayout>
      <QuoteTabs title="재고현황">
        <Box className="base_container  inventory_admin">
          <div className={styles.search_container}>
            <Box className={styles.search_container_box}>
              <Select
                value={condition}
                onChange={saveCondition}
                width="120px"
                border="none"
                boxShadow="none"
                _focus={{ boxShadow: "none", border: "none" }}
              >
                <option value="it_name">제품명</option>
                <option value="it_brand">제조사</option>
              </Select>
              <input
                className={styles.search_container_input}
                value={keyword}
                onChange={saveKeyword}
                placeholder="제품명,제조사"
                onKeyPress={handleEnter}
              />
              <Button
                onClick={handleSearch}
                bg="black"
                color="white"
                _hover={{ bg: "gray.700" }}
                width="150px"
                height="40px"
              >
                조회
              </Button>
            </Box>
          </div>
          <div className={styles.seller_radio_container}>
            <RadioGroup defaultValue="all" onChange={hanldeButtonBoxChange}>
              <Radio value="all">전체</Radio>
              <Radio value="approval">승인</Radio>
              <Radio value="unapproval">미승인</Radio>
              <Radio value="exposed">노출</Radio>
              <Radio value="unexposed">미노출</Radio>
            </RadioGroup>
          </div>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb="10px"
            px="45px"
          >
            {/* 왼쪽: 총 건수 + Excel 다운로드 */}
            <Box display="flex" alignItems="center" marginTop="15px">
              <Text className="category-counting" marginBottom="0">
                총{" "}
                <Text as="span" margin="0px 5px" color="red">
                  {totalCount.toLocaleString()}
                </Text>
                건
              </Text>

              <Button
                onClick={downloadExcel}
                colorScheme="red"
                marginLeft="10px"
              >
                엑셀 다운로드
              </Button>
            </Box>

            {/* 오른쪽: Select + 수정/삭제 버튼 */}
            <Box display="flex" alignItems="center" marginTop="15px">
              <Button onClick={modifyInventory} colorScheme="red">
                수정
              </Button>
              <Button
                onClick={deleteInventory}
                colorScheme="red"
                marginLeft="2"
              >
                삭제
              </Button>
              {/* ✅ 노출 설정 드롭다운 */}
              <Menu>
                <MenuButton as={Button} colorScheme="red" marginLeft="2">
                  노출 관리
                </MenuButton>
                <MenuList>
                  <MenuItem onClick={bulkExposeCurrentPage}>일괄 노출</MenuItem>
                  <MenuItem onClick={bulkUnexposeCurrentPage}>
                    일괄 미노출
                  </MenuItem>
                </MenuList>
              </Menu>

              <Select
                value={offset}
                onChange={ChangeOffset}
                marginLeft="2"
                defaultValue="30"
                width="auto"
              >
                <option value="10">10개씩 보기</option>
                <option value="30">30개씩 보기</option>
                <option value="50">50개씩 보기</option>
                <option value="100">100개씩 보기</option>
              </Select>
            </Box>
          </Box>

          <Box className="inventory_data_box">
            <Box className="inventory_data_box_line">
              <Box>
                <Table className="inventory_data_admin_table">
                  <Thead>
                    <Tr>
                      <Th width="30px">
                        <input
                          type="checkbox"
                          checked={allChecked}
                          onChange={handleCheckboxChangeAll}
                        ></input>
                      </Th>
                      <Th width="100px">부품번호</Th>
                      <Th width="80px">제조사</Th>
                      <Th width="50px">재고수량</Th>
                      <Th width="80px">제조년</Th>
                      <Th width="80px">패키징</Th>
                      <Th width="80px">가격</Th>
                      <Th width="100px">메모</Th>
                      <Th width="30px">노출여부</Th>
                      <Th width="40px">승인여부</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {data.length > 0
                      ? data.map((datum) => (
                          <Tr>
                            <Td>
                              <input
                                type="checkbox"
                                name="checkIT"
                                value={datum.it_id}
                                checked={checkedState[datum.it_id] || false}
                                onClick={(e) => handleCheckboxChange(e)}
                              ></input>
                            </Td>
                            <Td>
                              {" "}
                              <Input
                                placeholder={datum.it_name}
                                value={itemDetails[datum.it_id]?.it_name || ""}
                                onChange={(e) =>
                                  handleInputChange(
                                    datum.it_id,
                                    "it_name",
                                    e.target.value
                                  )
                                }
                              ></Input>
                            </Td>
                            <Td>
                              {" "}
                              <Input
                                placeholder={datum.it_brand}
                                value={itemDetails[datum.it_id]?.it_brand || ""}
                                onChange={(e) =>
                                  handleInputChange(
                                    datum.it_id,
                                    "it_brand",
                                    e.target.value
                                  )
                                }
                              ></Input>
                            </Td>
                            <Td>
                              {" "}
                              <Input
                                placeholder={datum.it_stock_qty}
                                value={
                                  formatNumber(
                                    itemDetails[datum.it_id]?.it_stock_qty
                                  ) || ""
                                }
                                onChange={(e) =>
                                  handleInputChange(
                                    datum.it_id,
                                    "it_stock_qty",
                                    e.target.value
                                  )
                                }
                              ></Input>
                            </Td>

                            <Td>
                              <Input
                                placeholder={datum.it_mobile_skin}
                                value={
                                  itemDetails[datum.it_id]?.it_mobile_skin || ""
                                }
                                onChange={(e) =>
                                  handleInputChange(
                                    datum.it_id,
                                    "it_mobile_skin",
                                    e.target.value
                                  )
                                }
                              ></Input>
                            </Td>
                            <Td>
                              {" "}
                              <Input
                                placeholder={datum.it_skin}
                                value={itemDetails[datum.it_id]?.it_skin || ""}
                                onChange={(e) =>
                                  handleInputChange(
                                    datum.it_id,
                                    "it_skin",
                                    e.target.value
                                  )
                                }
                              ></Input>
                            </Td>

                            <Td>
                              <Input
                                placeholder={datum.it_price}
                                value={
                                  formatNumber(
                                    itemDetails[datum.it_id]?.it_price
                                  ) || ""
                                }
                                onChange={(e) =>
                                  handleInputChange(
                                    datum.it_id,
                                    "it_price",
                                    e.target.value
                                  )
                                }
                              ></Input>
                            </Td>
                            <Td>
                              {" "}
                              <Input
                                placeholder={datum.it_sell_email}
                                value={
                                  itemDetails[datum.it_id]?.it_sell_email || ""
                                }
                                onChange={(e) =>
                                  handleInputChange(
                                    datum.it_id,
                                    "it_sell_email",
                                    e.target.value
                                  )
                                }
                              ></Input>
                            </Td>
                            <Td>
                              <Select
                                value={
                                  itemDetails[datum.it_id]?.it_is_visual ??
                                  (datum.it_is_visual === 1 ? "Y" : "N")
                                }
                                onChange={(e) =>
                                  handleInputChange(
                                    datum.it_id,
                                    "it_is_visual",
                                    e.target.value
                                  )
                                }
                                size="sm"
                                height="32px"
                                px={2}
                                borderRadius="md"
                                width="100%"
                                minW="60px" // 최소 너비 보장
                              >
                                <option value="Y">Y</option>
                                <option value="N">N</option>
                              </Select>
                            </Td>
                            <Td>
                              {" "}
                              <Input
                                placeholder={
                                  datum.channeling2 === 1 ? "Y" : "N"
                                }
                                disabled={true}
                              ></Input>
                            </Td>
                          </Tr>
                        ))
                      : ""}
                  </Tbody>
                </Table>
              </Box>
            </Box>
            <Pagination
              activePage={page}
              itemsCountPerPage={offset}
              totalItemsCount={totalCount}
              pageRangeDisplayed={5}
              prevPageText={"‹"}
              nextPageText={"›"}
              onChange={handlePageChange}
            />
          </Box>
        </Box>
      </QuoteTabs>
    </BaseLayout>
  );
}
