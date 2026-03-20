import {
  Box,
  Center,
  Heading,
  Flex,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  useDisclosure,
  Input,
  Text,
  Button,
  Checkbox,
} from "@chakra-ui/react";
import { GetCookie } from "../../provider/common";
import BaseLayout from "../../components/base_layout";
import React, { useState, useEffect, useCallback } from "react";
import { isMemberCheck } from "../../provider/auth";
import DaumPostcode from "react-daum-postcode";
import Pagination from "react-js-pagination";
import MypageNavigation from "../../components/navi/mypageNavi";

// 전역변수
const axios = require("axios").default;

export default function MypageShipping() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [data, setData] = useState([]);
  const [receivePlace, setReceivePlace] = useState("");
  const [receiveName, setReceiveName] = useState("");
  const [address, setAddress] = useState("");
  const [addressDetail, setAddressDetail] = useState("");
  const [tel, setTel] = useState("");
  const [defaultValue, setDefaultValue] = useState(0);
  const [hiddenSearch, setHiddenSearch] = useState(true);
  const [isUpdate, setIsUpdate] = useState(true);
  const [updateId, setUpdateId] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(1);

  useEffect(() => {
    isMemberCheck();
    getData();
  }, []);

  // 데이터를 얻는 함수
  const getData = async () => {
    const URL = process.env.PANDA_API_URL + `/api/user/address`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ` + (await GetCookie("token")),
      },
    });
    setData(res.data.list);
  };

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
        setTel(value);
        break;
    }
  });

  // 주소 찾기 함수
  const _handleComplete = (data) => {
    let fullAddress = data.address;
    setAddress(fullAddress);
    setHiddenSearch(true);
  };

  // 모달창 닫기
  const modalClose = () => {
    setDefaultValue(0);
    setReceivePlace("");
    setReceiveName("");
    setAddress("");
    setAddressDetail("");
    setTel("");
    setHiddenSearch(true);
    setIsUpdate(true);
    onClose();
  };

  // 배송지 추가 api
  const _registerNewShipping = async () => {
    const URL = process.env.PANDA_API_URL + "/api/user/address";
    // 필수항목 입력 유효성 검사
    if (receivePlace == "" || tel == "" || address == "" || receiveName == "") {
      alert("필수항목을 입력해주세요");
      return;
    }
    const reqData = {
      ad_subject: receivePlace,
      ad_default: defaultValue,
      ad_tel: tel,
      ad_addr1: address,
      ad_addr2: addressDetail,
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
      getData();
    } catch (e) {
      alert("등록이 실패하였습니다.");
    }
    modalClose();
    return;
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
        getData();
        onClose();
      } catch (e) {
        alert("배송지 삭제를 실패하였습니다.");
      }
      return;
    }
    return;
  };

  //배송지 수정 모달창
  const _updateModal = (ad_id) => {
    setIsUpdate(false);
    setUpdateId(ad_id);
    onOpen();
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
    if (receivePlace == "" || tel == "" || address == "" || receiveName == "") {
      alert("필수항목을 입력해주세요");
      return;
    }
    const reqData = {
      ad_subject: receivePlace,
      ad_default: defaultValue,
      ad_tel: tel,
      ad_addr1: address,
      ad_addr2: addressDetail,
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
      getData();
      onClose();
    } catch (e) {
      alert("수정이 실패하였습니다.");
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

  // 현재 페이지 나타내는 함수
  const handlePageChange = (page) => {
    setPage(page);
  };

  return (
    <BaseLayout>
      <Modal blockScrollOnMount={false} isOpen={isOpen} onClose={onClose}>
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
                    value={tel}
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
                    등록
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
      <Box className="center">
        <Flex
          color="white"
          templateRows="repeat(2, 1fr)"
          templateColumns="repeat(5, 1fr)"
          gap={4}
          className="center-body"
        >
          <MypageNavigation />
          <Box width="20px"></Box>
          <Box marginBottom="20px">
            <Box bg="white" w="100%" p={4} color="black">
              <Heading as="h4" size="lg" color="#333" letterSpacing="-2px">
                배송지 관리
              </Heading>
            </Box>

            <Center className="center-body_list" mt="2">
              <Table variant="simple">
                <Thead>
                  <Tr bg="#f9f9f9">
                    <Th>배송지명</Th>
                    <Th>받는 사람</Th>
                    <Th textAlign="center">주소</Th>
                    <Th textAlign="center">연락처</Th>
                    <Th textAlign="center">비고</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {data.length > 0
                    ? data.map((e) => (
                        <Tr>
                          <Td>
                            {e.ad_subject}
                            {e.ad_default == 1 ? (
                              <Center
                                bg="white"
                                h=""
                                w="10"
                                color="red"
                                border="1px"
                                marginTop="1"
                              >
                                기본
                              </Center>
                            ) : (
                              ""
                            )}
                          </Td>
                          <Td>{e.ad_name}</Td>
                          <Td fontSize="12px">
                            {e.ad_addr1}
                            {e.ad_addr2}{" "}
                          </Td>
                          <Td>{e.ad_tel}</Td>
                          <Td>
                            <Box
                              marginRight={1}
                              as="button"
                              height="30px"
                              lineHeight="1.2"
                              transition="all 0.2s cubic-bezier(.08,.52,.52,1)"
                              border="1px"
                              px="8px"
                              borderRadius="2px"
                              fontSize="13px"
                              letterSpacing="-2px"
                              fontWeight="semibold"
                              bg="#f5f6f7"
                              borderColor="#ccd0d5"
                              color="#4b4f56"
                              _hover={{ bg: "#ebedf0" }}
                              _active={{
                                bg: "#dddfe2",
                                transform: "scale(0.98)",
                                borderColor: "#bec3c9",
                              }}
                              _focus={{
                                boxShadow:
                                  "0 0 1px 2px rgba(88, 144, 255, .75), 0 1px 1px rgba(0, 0, 0, .15)",
                              }}
                              onClick={() => _updateModal(e.ad_id)}
                            >
                              수정
                            </Box>
                            <Box
                              as="button"
                              height="30px"
                              lineHeight="1.2"
                              transition="all 0.2s cubic-bezier(.08,.52,.52,1)"
                              border="1px"
                              px="8px"
                              borderRadius="2px"
                              fontSize="13px"
                              letterSpacing="-2px"
                              fontWeight="semibold"
                              bg="#f5f6f7"
                              borderColor="#ccd0d5"
                              color="#4b4f56"
                              _hover={{ bg: "#ebedf0" }}
                              _active={{
                                bg: "#dddfe2",
                                transform: "scale(0.98)",
                                borderColor: "#bec3c9",
                              }}
                              _focus={{
                                boxShadow:
                                  "0 0 1px 2px rgba(88, 144, 255, .75), 0 1px 1px rgba(0, 0, 0, .15)",
                              }}
                              onClick={() => _deleteShipping(e.ad_id)}
                            >
                              삭제
                            </Box>
                          </Td>
                        </Tr>
                      ))
                    : ""}
                </Tbody>
              </Table>
            </Center>
            <Box width="100%" textAlign="right" paddingRight="30px">
              <Box
                marginTop="15"
                as="button"
                height="35px"
                lineHeight="1.2"
                transition="all 0.2s cubic-bezier(.08,.52,.52,1)"
                border="1px"
                px="8px"
                borderRadius="2px"
                fontSize="13px"
                letterSpacing="-2px"
                fontWeight="semibold"
                bg="#f5f6f7"
                borderColor="#ccd0d5"
                color="#4b4f56"
                _hover={{ bg: "#ebedf0" }}
                _active={{
                  bg: "#dddfe2",
                  transform: "scale(0.98)",
                  borderColor: "#bec3c9",
                }}
                _focus={{
                  boxShadow:
                    "0 0 1px 2px rgba(88, 144, 255, .75), 0 1px 1px rgba(0, 0, 0, .15)",
                }}
                onClick={onOpen}
              >
                배송지 추가
              </Box>
            </Box>
            <Pagination
              activePage={page}
              itemsCountPerPage={perPage}
              totalItemsCount={total}
              pageRangeDisplayed={5}
              prevPageText={"‹"}
              nextPageText={"›"}
              onChange={handlePageChange}
            />
          </Box>
        </Flex>
      </Box>
    </BaseLayout>
  );
}
