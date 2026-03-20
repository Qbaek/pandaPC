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
import { GetCookie } from "../../../provider/common";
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
  const [postCode, setPostCode] = useState("");
  const [email, setEmail] = useState("");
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
      receiveName == "" ||
      email == "" ||
      postCode == ""
    ) {
      alert("Please fill in the required fields.");
      return;
    }
    const reqData = {
      ad_subject: receivePlace,
      ad_default: defaultValue,
      ad_tel: receiveTel,
      ad_addr1: address,
      // [TODO] postalcode 입력할 것
      ad_addr2: postCode,
      // [TODO] 이메일 정보 입력할 것
      ad_addr3: email,
      ad_addr1_eng: "",
      ad_name: receiveName,
    };
    try {
      const res = await axios.post(URL, reqData, {
        headers: {
          Authorization: `Bearer ` + (await GetCookie("token")),
        },
      });
      alert("Successfully registered.");
      // 그림을 다시 그릴 것
      getDeliveryAddressData();
      // getData();
    } catch (e) {
      alert("Registration failed.");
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
        setPostCode(value);
        break;
      case "address3":
        setEmail(value);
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
    setPostCode(e.ad_addr2);
    setEmail(e.ad_addr3);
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
    setPostCode("");
    setEmail("");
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
    if (confirm("Are you sure you want to delete?") == true) {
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
        alert("Failed to delete the shipping address.");
      }
      return;
    }
    return;
  };

  //배송지 수정
  const _updateShipping = async () => {
    if (updateId == "") {
      alert("Invalid path.");
      return;
    }
    const URL = process.env.PANDA_API_URL + `/api/user/address/${updateId}`;
    // 필수항목 입력 유효성 검사
    if (
      receivePlace == "" ||
      receiveTel == "" ||
      address == "" ||
      receiveName == "" ||
      email == "" ||
      postCode == ""
    ) {
      alert("Please fill in the required fields.");
      return;
    }
    const reqData = {
      ad_subject: receivePlace,
      ad_default: defaultValue,
      ad_tel: receiveTel,
      ad_addr1: address,
      // [TODO] 수정시 postalcode
      ad_addr2: postCode,
      // [TODO] 수정시 email
      ad_addr3: email,
      ad_addr1_eng: "",
      ad_name: receiveName,
    };
    try {
      const res = await axios.patch(URL, reqData, {
        headers: {
          Authorization: `Bearer ` + (await GetCookie("token")),
        },
      });
      alert(" Successfully updated.");
      // 그림을 다시 그릴 것
      getDeliveryAddressData();
      onClose();
    } catch (e) {
      alert("The update failed.");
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
        <button onClick={handleOpen}>Add</button>
      </div>
      <table className="mypage_address_table">
        <colgroup>
          <col width="10%" />
          <col width="10%" />
          <col width="10%" />
          <col width="30%" />
          <col width="10%" />
          <col width="10%" />
          <col width="10%" />
          <col width="10%" />
        </colgroup>
        <thead className="mypage_wish_head">
          <tr>
            <th></th>
            <th>Name</th>
            <th>Recipient</th>
            <th>Address</th>
            <th>PostCode</th>
            <th>Email</th>
            <th>Phone Number</th>
            <th>Remarks</th>
          </tr>
        </thead>

        <tbody className="mypage_wish_body">
          {deliveryList.length > 0 ? (
            deliveryList.map((e) => (
              <tr>
                <td>
                  {e.ad_default == 1 ? (
                    <span className="mypage_address_base">Default</span>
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

                <td className="mypage_delivery_address">{e.ad_addr1}</td>
                <td> {e.ad_addr2} </td>
                <td>{e.ad_addr3}</td>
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
                    Edit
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
                    Del
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={8}>No shipping address registered.</td>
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
                    <div>Default</div>
                  </div>
                ) : (
                  ""
                )}

                <div className="address_items_nickname">
                  <span>Name : </span>
                  <p>{e.ad_subject}</p>
                </div>
                <div className="address_items_receiver">
                  <span>Recipient :</span>
                  <p>{e.ad_name}</p>
                </div>

                <div className="address_items_info">
                  <span>Address</span>
                  <p>{e.ad_addr1}</p>
                </div>
                <div className="address_items_number">
                  <span>PostCode :</span>
                  <p>{e.ad_addr2} </p>
                </div>
                <div className="address_items_number">
                  <span>Email :</span>
                  <p>{e.ad_addr3}</p>
                </div>
                <div className="address_items_number">
                  <span>Phone Number :</span>
                  <p>{e.ad_tel}</p>
                </div>

                <div className="address_items_btns">
                  <button className="modify" onClick={() => _updateModal(e)}>
                    Edit
                  </button>
                  <button
                    className="del"
                    onClick={() => _deleteShipping(e.ad_id)}
                  >
                    Del
                  </button>
                </div>
              </li>
            ))
          ) : (
            <li className="mypage_address_no_items">
              <p>No shipping address registered.</p>
            </li>
          )}
        </ul>
      </div>
      <Modal blockScrollOnMount={false} isOpen={isOpen} onClose={handleClose}>
        <ModalOverlay />
        <ModalContent height="520px!important">
          <ModalHeader fontSize="md" color="gray.600" borderBottomWidth={1}>
            {isUpdate ? "Add" : "Edit"}
          </ModalHeader>
          <ModalBody className="shipping-modal-body">
            {hiddenSearch ? (
              <>
                <Box>
                  <Text> * Name </Text>
                  <Input
                    value={receivePlace}
                    name="place"
                    isRequired={true}
                    onChange={handleChange}
                  />
                </Box>
                <Box>
                  <Text>* Recipient</Text>
                  <Input
                    value={receiveName}
                    name="name"
                    isRequired={true}
                    onChange={handleChange}
                  />
                </Box>
                <Box>
                  <Text>* Address</Text>
                  <Box className="shipping-search-address">
                    <Input
                      value={address}
                      name="address1"
                      isRequired={true}
                      onChange={handleChange}
                    />
                  </Box>
                </Box>
                <Box>
                  <Text>* Postal Code</Text>
                  <Input
                    value={postCode}
                    name="address2"
                    isRequired={true}
                    onChange={handleChange}
                  />
                </Box>
                <Box>
                  <Text>* Email</Text>
                  <Input
                    value={email}
                    name="address3"
                    isRequired={true}
                    onChange={handleChange}
                  />
                </Box>
                <Box>
                  <Text>* Phone Number</Text>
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
                  <Text>Default</Text>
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
                    {isUpdate ? "Submit" : "Edit"}
                  </Button>
                  <Button colorScheme="gray" onClick={modalClose} size="sm">
                    Close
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
                  Back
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
