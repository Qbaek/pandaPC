/* eslint-disable @next/next/no-html-link-for-pages */
import {
  Box,
  Text,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  useDisclosure,
  Input,
  Button,
  Checkbox,
  ModalFooter,
  Center,
} from "@chakra-ui/react";
import React, { useState, useEffect, useCallback } from "react";
import { GetCookie } from "../../provider/common";
import Pagination from "react-js-pagination";
import DaumPostcode from "react-daum-postcode";
const axios = require("axios").default;

function Delivery() {
  // 배송지 관리
  // 배송지 리스트 조회
  const [deliveryList, setDeliveryList] = useState([]);
  const [addressPage, setAddressPage] = useState(1);
  const [addressPerPage, setAddressPerPage] = useState(10);
  const [addressTotal, setAddressTotal] = useState("");
  const [tel, setTel] = useState("");
  // 배송관련 모달 팝업
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [isUpdate, setIsUpdate] = useState(true);
  const [updateId, setUpdateId] = useState("");
  const [hiddenSearch, setHiddenSearch] = useState(true);
  const [receivePlace, setReceivePlace] = useState("");
  const [receiveName, setReceiveName] = useState("");
  const [address, setAddress] = useState("");
  const [addressDetail, setAddressDetail] = useState("");
  const [defaultValue, setDefaultValue] = useState(0);
  const [receiveTel, setReceiveTel] = useState("");
  useEffect(() => {
    // 가장 최신 내역 견적 내역 조회
    getDeliveryAddressData();
  }, [addressPage]);

  const getDeliveryAddressData = async () => {
    // 배송지 데이터를 가져오는 로직
    const URL =
      // process.env.PANDA_API_URL + `/api/user/address&page=${addressPage}`;
      process.env.PANDA_API_URL +
      `/api/user/address?page=${addressPage}&offset=10`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ` + (await GetCookie("token")),
      },
    });
    setDeliveryList(res.data.list);
    setAddressTotal(res.data.total);
  };

  const handleAddressPageChange = (addressPage) => {
    setAddressPage(addressPage);
  };

  // 배송지 추가 api
  const _registerNewShipping = async () => {
    const URL = process.env.PANDA_API_URL + "/api/user/address";
    // 필수항목 입력 유효성 검사
    if (
      receivePlace == "" ||
      receiveTel == "" ||
      address == "" ||
      receiveName == ""
    ) {
      alert("필수항목을 입력해주세요");
      return;
    }
    const reqData = {
      ad_subject: receivePlace,
      ad_default: defaultValue,
      ad_tel: receiveTel,
      ad_addr1: address,
      ad_addr2: addressDetail,
      // 영어 버전에서 사용
      ad_addr3: "",
      ad_addr1_eng: "",
      ad_name: receiveName,
    };
    try {
      const res = await axios.post(URL, reqData, {
        headers: {
          Authorization: `Bearer ` + (await GetCookie("token")),
        },
      });
      alert("등록이 성공하였습니다.");
      // 그림을 다시 그릴 것
      getDeliveryAddressData();
      // getData();
    } catch (e) {
      alert("등록이 실패하였습니다.");
    }
    modalClose();
    return;
  };

  const handleCheckbox = useCallback((e) => {
    let checked = e.target.checked;
    if (checked === true) {
      setDefaultValue(1);
    } else {
      setDefaultValue(0);
    }
    return;
  });
  // 모달창 input
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    switch (name) {
      case "place":
        setReceivePlace(value);
        break;
      case "name":
        setReceiveName(value);
        break;
      case "address1":
        setAddress(value);
        break;
      case "address2":
        setAddressDetail(value);
        break;
      case "tel":
        setReceiveTel(value);
        break;
    }
  });

  //배송지 수정 모달창
  const _updateModal = (e) => {
    //배송지명
    setReceivePlace(e.ad_subject);
    // 수령인
    setReceiveName(e.ad_name);
    // 주소
    setAddress(e.ad_addr1);
    // 상세주소
    setAddressDetail(e.ad_addr2);
    // 전화번호
    setReceiveTel(e.ad_tel);
    setIsUpdate(false);
    setUpdateId(e.ad_id);
    //기본 설정
    setDefaultValue(e.ad_default);
    onOpen();
    return;
  };

  // 모달창 닫기
  const modalClose = () => {
    setDefaultValue(0);
    setReceivePlace("");
    setReceiveName("");
    setAddress("");
    setAddressDetail("");
    setReceiveTel("");
    setHiddenSearch(true);
    setIsUpdate(true);
    onClose();
  };

  // 주소 찾기 함수
  const _handleComplete = (data) => {
    let fullAddress = data.address;
    setAddress(fullAddress);
    setHiddenSearch(true);
  };

  // 배송지 삭제
  const _deleteShipping = async (ad_id) => {
    if (confirm("정말 삭제하시겠습니까?") == true) {
      const URL = process.env.PANDA_API_URL + `/api/user/address/${ad_id}`;
      try {
        const res = await axios.delete(URL, {
          headers: {
            Authorization: `Bearer ` + (await GetCookie("token")),
          },
        });
        // 그림을 다시 그릴 것
        getDeliveryAddressData();
      } catch (e) {
        alert("배송지 삭제를 실패하였습니다.");
      }
      return;
    }
    return;
  };

  //배송지 수정
  const _updateShipping = async () => {
    if (updateId == "") {
      alert("잘못된 경로입니다");
      return;
    }
    const URL = process.env.PANDA_API_URL + `/api/user/address/${updateId}`;
    // 필수항목 입력 유효성 검사
    if (
      receivePlace == "" ||
      receiveTel == "" ||
      address == "" ||
      receiveName == ""
    ) {
      alert("필수항목을 입력해주세요");
      return;
    }
    const reqData = {
      ad_subject: receivePlace,
      ad_default: defaultValue,
      ad_tel: receiveTel,
      ad_addr1: address,
      ad_addr2: addressDetail,
      // 영문에서 사용
      ad_addr3: "",
      ad_addr1_eng: "",
      ad_name: receiveName,
    };
    try {
      const res = await axios.patch(URL, reqData, {
        headers: {
          Authorization: `Bearer ` + (await GetCookie("token")),
        },
      });
      alert("수정이 성공하였습니다.");
      // 그림을 다시 그릴 것
      getDeliveryAddressData();
      onClose();
    } catch (e) {
      alert("수정이 실패하였습니다.");
    }
    modalClose();
    return;
  };

  const handleOpen = () => {
    if (deliveryList.length === 0) {
      //등록된 배송지가 하나도 없는 경우 기본 값으로 나오게 할 것
      setDefaultValue(1);
    }
    onOpen();
  };
  const handleClose = () => {
    modalClose();
  };

  return (
    <>
      <div className="mypage_address_add">
        <button onClick={handleOpen}>배송지 추가</button>
      </div>

      <table className="mypage_address_table">
        <colgroup>
          <col width="10%" />
          <col width="15%" />
          <col width="15%" />
          <col width="35%" />
          <col width="15%" />
          <col width="10%" />
        </colgroup>
        <thead className="mypage_wish_head">
          <tr>
            <th></th>
            <th>배송지명</th>
            <th>받는 사람</th>
            <th>주소</th>
            <th>연락처</th>
            <th>비고</th>
          </tr>
        </thead>

        <tbody className="mypage_wish_body">
          {deliveryList.length > 0 ? (
            deliveryList.map((e) => (
              <tr>
                <td>
                  {e.ad_default == 1 ? (
                    <span className="mypage_address_base">기본</span>
                  ) : (
                    ""
                  )}
                </td>
                <td>
                  <span style={{ display: "inline-block" }}>
                    {e.ad_subject}
                  </span>
                </td>
                <td>
                  <span>{e.ad_name}</span>
                </td>

                <td className="mypage_delivery_address">
                  {e.ad_addr1}
                  {e.ad_addr2}{" "}
                </td>
                <td>{e.ad_tel}</td>

                <td>
                  <button
                    className="mypage_address_btn"
                    style={{
                      width: "40px",
                      height: "32px",
                      fontWeight: "400",
                      color: "#fff",
                      background: "#111",
                      marginBottom: "0",
                    }}
                    onClick={() => _updateModal(e)}
                  >
                    수정
                  </button>
                  <button
                    className="mypage_address_btn"
                    style={{
                      marginLeft: "10px",
                      width: "40px",
                      height: "32px",
                      fontWeight: "400",
                      color: "#fff",
                      background: "#E53E3E",
                      marginBottom: "0",
                    }}
                    onClick={() => _deleteShipping(e.ad_id)}
                  >
                    삭제
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6}>등록된 배송지가 없습니다.</td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="mypage_address_mobile">
        <ul>
          {deliveryList.length > 0 ? (
            deliveryList.map((e) => (
              <li className="mypage_address_items">
                {e.ad_default == 1 ? (
                  <div className="address_items_default">
                    <div>기본</div>
                  </div>
                ) : (
                  ""
                )}

                <div className="address_items_nickname">
                  <span>배송지명 : </span>
                  <p>{e.ad_subject}</p>
                </div>
                <div className="address_items_receiver">
                  <span>받는 사람 :</span>
                  <p>{e.ad_name}</p>
                </div>

                <div className="address_items_info">
                  <span>주소</span>
                  <p>{e.ad_addr1}</p>
                  <p>{e.ad_addr2} </p>
                </div>
                <div className="address_items_number">
                  <span>연락처 :</span>
                  <p>{e.ad_tel}</p>
                </div>

                <div className="address_items_btns">
                  <button className="modify" onClick={() => _updateModal(e)}>
                    수정
                  </button>
                  <button
                    className="del"
                    onClick={() => _deleteShipping(e.ad_id)}
                  >
                    삭제
                  </button>
                </div>
              </li>
            ))
          ) : (
            <li className="mypage_address_no_items">
              <p>등록된 배송지가 없습니다.</p>
            </li>
          )}
        </ul>
      </div>

      <Modal blockScrollOnMount={false} isOpen={isOpen} onClose={handleClose}>
        <ModalOverlay />
        <ModalContent height="520px!important">
          <ModalHeader fontSize="md" color="gray.600" borderBottomWidth={1}>
            {isUpdate ? "배송지 추가" : "배송지 수정"}
          </ModalHeader>
          <ModalBody className="shipping-modal-body">
            {hiddenSearch ? (
              <>
                <Box>
                  <Text> *배송지명 </Text>
                  <Input
                    value={receivePlace}
                    name="place"
                    isRequired={true}
                    onChange={handleChange}
                  />
                </Box>
                <Box>
                  <Text>*수령인</Text>
                  <Input
                    value={receiveName}
                    name="name"
                    isRequired={true}
                    onChange={handleChange}
                  />
                </Box>
                <Box>
                  <Text>*주소</Text>
                  <Box className="shipping-search-address">
                    <Input
                      value={address}
                      name="address1"
                      isDisabled={true}
                      onChange={handleChange}
                    />
                    <Button
                      onClick={() => {
                        setHiddenSearch(false);
                      }}
                      marginLeft="5px"
                    >
                      주소 찾기
                    </Button>
                  </Box>
                </Box>
                <Box>
                  <Text>상세주소</Text>
                  <Input
                    value={addressDetail}
                    name="address2"
                    isRequired={true}
                    onChange={handleChange}
                  />
                </Box>
                <Box>
                  <Text>*연락처</Text>
                  <Input
                    value={receiveTel}
                    name="tel"
                    isRequired={true}
                    onChange={handleChange}
                  />
                </Box>
                <Box className="shipping-search-address shipping-checkbox">
                  <Checkbox
                    value={tel}
                    className="search__filter-checkbox"
                    onChange={handleCheckbox}
                    marginRight="10px"
                    defaultChecked={defaultValue === 1}
                  />
                  <Text>기본 설정</Text>
                </Box>
              </>
            ) : (
              <DaumPostcode onComplete={_handleComplete} />
            )}
          </ModalBody>
          <ModalFooter>
            <Center>
              {hiddenSearch ? (
                <>
                  <Button
                    colorScheme="red"
                    mr={3}
                    size="sm"
                    onClick={
                      isUpdate
                        ? () => _registerNewShipping()
                        : () => _updateShipping()
                    }
                  >
                    {isUpdate ? "등록" : "수정"}
                  </Button>
                  <Button colorScheme="gray" onClick={modalClose} size="sm">
                    닫기
                  </Button>
                </>
              ) : (
                <Button
                  colorScheme="gray"
                  onClick={() => {
                    setHiddenSearch(true);
                  }}
                  size="sm"
                >
                  뒤로가기
                </Button>
              )}
            </Center>
          </ModalFooter>
        </ModalContent>
      </Modal>
      {deliveryList.length > 0 ? (
        <div className="mypage_pagination">
          <Pagination
            activePage={addressPage}
            itemsCountPerPage={addressPerPage}
            totalItemsCount={addressTotal}
            pageRangeDisplayed={5}
            prevPageText={"‹"}
            nextPageText={"›"}
            onChange={handleAddressPageChange}
          />
        </div>
      ) : (
        ""
      )}
    </>
  );
}

export default Delivery;
