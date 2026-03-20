import {
  Box,
  Button,
  Checkbox,
  CheckboxGroup,
  Center,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Image,
  Text,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Input,
} from "@chakra-ui/react";
import React from "react";
import BaseLayout from "../../../components/en/index_layout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { GetCookie } from "../../../provider/common";
import { isLoginCheck } from "../../../provider/auth";
import axios from "axios";

const API_URL = process.env.PANDA_API_URL;
export default class CartView extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      cartList: [],
      allChecked: true,
      allIdxList: [],
      checkedIdxList: [],
      checkedCtIdList: [],
      user: [],
    };
  }

  async componentDidMount() {
    await this._getCartList();
  }

  // 견적 리스트 불러오기
  _getCartList = async () => {
    this.setState({ allIdxList: [] });
    //기본 상품 정보 세팅
    const res = await axios.get(
      process.env.PANDA_API_URL + "/api/mall/getQuoteLists",
      {
        headers: { Authorization: "Bearer " + (await GetCookie("token")) },
      }
    );
    this.setState({
      cartList: res.data.data,
      checkedCtIdList: res.data.ids,
      user: res.data.user,
    });
    //전체 리스트 처리
    await res.data.data.forEach((element, index) => {
      this.setState({
        allIdxList: this.state.allIdxList.concat(index),
      });
    });
    this.setState({
      checkedIdxList: this.state.allIdxList,
    });
  };
  //수량 수정하기
  _handleQty = () => {};
  //체크된 데이터 확인
  _setCheckedData = async () => {};
  //개별 아이템 수량 업데이트
  _cartQtyUpdate = async () => {};
  //장바구니 앞에 선택박스로 삭제
  //[TODO] 견적바구니 개수 올라가게 할 것
  _deleteCartSelect = async (checkedIdxList) => {
    if (checkedIdxList.length === 0) {
      alert("Please select the item(s) to delete.");
      return;
    }
    const body = [];
    for (const row of checkedIdxList) {
      body.push({
        id: this.state.cartList[row].id,
      });
    }
    if (confirm("Are you sure you want to delete?") === true) {
      // 해당 휴지통에 id 값을 읽는다.
      const res = await axios.post(
        process.env.PANDA_API_URL + "/api/mall/deleteQuoteLists",
        body,
        {
          headers: { Authorization: "Bearer " + (await GetCookie("token")) },
        }
      );
      if (res.data.status === 200) {
        location.reload();
        return;
      } else {
        alert(
          "An error occurred during the deletion process. If the problem persists, please contact PandaParts."
        );
        return;
      }
    }
  };
  _saveCartSelect = async (checkedIdxList) => {
    if (checkedIdxList.length === 0) {
      alert("Please select the item(s) to save.");
      return;
    }
    const body = [];
    for (const row of checkedIdxList) {
      body.push({
        quoteKey: this.state.cartList[row].id,
        qty: Number(this.state.cartList[row].target_qty),
        price:
          this.state.cartList[row].target_price === null
            ? null
            : Number(
                this._sanitizePrice(this.state.cartList[row].target_price)
              ),
      });
    }
    if (confirm("Are you sure you want to save?") === true) {
      // 해당 휴지통에 id 값을 읽는다.
      const res = await axios.post(
        process.env.PANDA_API_URL + "/api/cart/quote",
        body,
        {
          headers: { Authorization: "Bearer " + (await GetCookie("token")) },
        }
      );
      if (res.data.status === 200) {
        // location.reload();
        return;
      } else {
        alert(
          "An error occurred during the deletion process. If the problem persists, please contact PandaParts."
        );
        return;
      }
    }
  };
  //휴지통 눌렀을때 삭제
  //[TODO] 견적바구니 개수 올라가게 할 것
  _deleCartsUnit = async (id) => {
    const body = [];
    body.push({
      id: id,
    });
    if (confirm("Are you sure you want to delete?") === true) {
      // 해당 휴지통에 id 값을 읽는다.
      const res = await axios.post(
        process.env.PANDA_API_URL + "/api/mall/deleteQuoteLists",
        body,
        {
          headers: { Authorization: "Bearer " + (await GetCookie("token")) },
        }
      );
      if (res.data.status === 200) {
        location.reload();
      } else {
        alert(
          "An error occurred during the deletion process. If the problem persists, please contact PandaParts."
        );
      }
    }
  };
  //데이터 변경시에 바꿀것
  _handleUpdateData = async (id, columName, value) => {
    // id는 클릭된것에 id값 (내부 순서아님)
    // columnName 은 변경할 컬럼명
    // value는 실제 변경되는 값
    this.setState((prevState) => ({
      cartList: prevState.cartList.map((item) =>
        item.id === id ? { ...item, [columName]: value } : item
      ),
    }));
  };

  // 특수문자 및 소수점 제거 함수 (숫자만 남김)
  _sanitizePrice = (price) => {
    if (typeof price === "string") {
      const deleteCharacter = price.replace(/[^0-9]/g, ""); // 숫자 이외의 모든 문자 제거
      return deleteCharacter;
    }
    return price;
  };

  //견적요청하기 누르면 기존에 데이터를 저장하면서 완료 처리를 한다.
  _saveInputData = async (es_id) => {
    const quoteBody = [];

    for (const row of this.state.checkedIdxList) {
      quoteBody.push({
        id: this.state.cartList[row].id,
        target_qty: Number(this.state.cartList[row].target_qty),
        // 비어있는 경우에는 비어있는값으로 들어가고 입력하면 입력한값으로 들어간다
        target_price:
          this.state.cartList[row].target_price === null
            ? ""
            : Number(
                this._sanitizePrice(this.state.cartList[row].target_price)
              ),
        etc: this.state.cartList[row].etc,
        es_id: es_id,
      });
    }

    const res = await axios.post(
      process.env.PANDA_API_URL + "/api/mall/modifyQuoteLists",
      quoteBody,
      {
        headers: {
          Authorization: "Bearer " + (await GetCookie("token")),
        },
      }
    );
    return res;
  };
  //컴바인봇 견적 문의하기
  _requestCombineBot = async () => {
    const items = [];
    for (const row of this.state.checkedIdxList) {
      items.push({
        partnumber: this.state.cartList[row].it_name,
        manufacturer: this.state.cartList[row].it_brand,
        quantity: Number(this.state.cartList[row].target_qty),
        target_price:
          this.state.cartList[row].target_price === null
            ? null
            : Number(
                this._sanitizePrice(this.state.cartList[row].target_price)
              ),
      });
    }
    const body = {
      writer_email: this.state.user.mb_id,
      user_name: this.state.user.mb_name,
      user_tel: this.state.user.mb_tel,
      user_company: this.state.user.mb_nick ?? null,
      es_auto: "N",
      admin_es: "N",
      combine: "Y",
      items: items,
    };

    const URL = process.env.PANDA_API_URL + "/api/estimate";
    const result = await axios.post(URL, body, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${await GetCookie("token")}`,
      },
    });
    return result;
  };
  //견적요청 하기
  _checkOut = async () => {
    if (this.state.checkedIdxList.length === 0) {
      alert("Please select the items for RFQ.");
      return;
    }

    if (
      this.state.user.mb_tel === "" ||
      this.state.user.mb_tel === undefined ||
      this.state.user.mb_tel === null
    ) {
      alert("Enter phone number.");
      return;
    }
    if (this.state.checkedIdxList.length > 0) {
      // 실제 g5_shop_quote 에 저장이 되고 나서 컴바인봇 문의하기 진행한다.
      const result = await this._requestCombineBot();
      if (result.data.status === 201) {
        // 현재 입력된 값을 저장한다.
        const res = await this._saveInputData(result.data.data.es_id);
        if (res.data.status === 200) {
          if ((await isLoginCheck()) == true) {
            window.location.href = `/en/estimate/done?es_id=${Number(
              result.data.data.es_id
            )}`;
          } else {
            window.location.href = `/en`;
          }
          return;
        } else {
          alert("Unsuccessfully submitted.");
        }
      } else {
        alert("An Error Occurred.");
      }
    }
  };
  //체크박스 전체 선택시
  // 체크박스 전체 선택
  _onChangeAll = async (e) => {
    if (e.target.checked === true) {
      await this.setState({ checkedIdxList: this.state.allIdxList });
    } else {
      await this.setState({ checkedIdxList: [] });
    }
  };
  //체크박스 선택시
  _onChangeEach = async (e, index) => {
    // 체크할 시 CheckList에 id값 넣기
    if (e.target.checked) {
      await this.setState({
        checkedIdxList: this.state.checkedIdxList.concat(index),
      });
      // 체크 해제할 시 CheckList에서 해당 id값이 `아닌` 값만 배열에 넣기
    } else {
      var array = [...this.state.checkedIdxList]; // make a separate copy of the array
      //array.splice(index, index);
      let filtered = array.filter((element) => element !== index);
      await this.setState({ checkedIdxList: filtered });
    }
  };

  // 전화번호 문자, 특수문자 막기
  _checkPhoneNumber = async (e) => {
    const special = /[\s\{\}\[\]\/?.,;:|\)*~`!^\_+<>@\#$%&\\\=\(\'\"]/g;
    const character = /[a-z|ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g;
    const ele = e.target;

    if (special.test(ele.value)) {
      ele.value = ele.value.replace(special, "");
      alert("Special characters are not allowed.");
      this._changeBlank();
    } else if (character.test(ele.value)) {
      ele.value = ele.value.replace(character, "");
      alert("Characters are not allowed.");
      this._changeBlank();
    }
  };

  // 전화번호 문자, 특수문자 입력 시, mb_tel값 인위적으로 빈칸으로 만들기
  _changeBlank = async () => {
    this.setState((prevState) => ({
      user: {
        ...prevState.user,
        mb_tel: "",
      },
    }));
  };

  _handlePhoneNumber = (e) => {
    this.setState((prevState) => ({
      user: {
        ...prevState.user,
        mb_tel: e.target.value,
      },
    }));
  };

  render() {
    return (
      <BaseLayout>
        <Box className="base_container market_cart_en">
          <Box className="quote_market_banner_en" clear="both">
            {" "}
            <h3>RFQ Cart</h3>
            <Box className="quote_market_indicate_en">
              <Box className="active">
                <Box className="quote_market_bx_en">
                  <img src="../../images/icon/quote_cart.png" />
                  <p>RFQ Cart</p>
                </Box>
              </Box>
              <Box>
                <Box className="quote_market_bx_en">
                  <img src="../../images/icon/complete_quote.png" />
                  <p>Complete</p>
                </Box>
              </Box>
            </Box>
          </Box>
          <Box className="quote_market_head_en flex-between">
            <Text>
              We will be notified through email when your RFQ is successfully
              uploaded.
            </Text>
          </Box>{" "}
          <div className="quote_market_content_en">
            <div>
              <table>
                <tbody className="mypage_info_body">
                  <tr>
                    <th>
                      <span>■</span>Email
                    </th>
                    <td>
                      <input value={this.state.user?.mb_email || ""} disabled />
                    </td>
                  </tr>
                  <tr>
                    <th>
                      <span>■</span>Phone Number
                    </th>
                    <td>
                      <input
                        onChange={this._handlePhoneNumber}
                        onKeyUp={this._checkPhoneNumber}
                        value={this.state.user?.mb_tel || ""}
                        name="mb_tel"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <Center className="quote_market_body_en" mt="2">
            <Box>
              <CheckboxGroup defaultValue={this.state.checkedIdxList}>
                <Table
                  variant="simple"
                  borderTop="1px"
                  borderColor="#555"
                  className="cart-pc-box"
                >
                  <Thead>
                    <Tr bg="#f9f9f9">
                      <Th>
                        <Checkbox
                          className="cart-checkbox"
                          onChange={(event) => {
                            this._onChangeAll(event);
                          }}
                          defaultChecked={true}
                          isChecked={
                            this.state.checkedIdxList.length ===
                            this.state.allIdxList.length
                              ? true
                              : false
                          }
                        />
                      </Th>
                      <Th>NO</Th>
                      <Th textAlign="center">PART NUMBER</Th>
                      <Th textAlign="center" width="120px">
                        STOCK
                      </Th>
                      <Th textAlign="center" width="230px">
                        QUANTITY{" "}
                      </Th>
                      <Th textAlign="center">Target Price</Th>
                      <Th width="80px"></Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {this.state.cartList.length > 0 ? (
                      this.state.cartList.map((row, i) => (
                        <Tr>
                          <Td>
                            <Checkbox
                              id={row.id}
                              name="cart_checked"
                              borderColor="#C4C4C4"
                              defaultChecked={true}
                              onChange={(event) => this._onChangeEach(event, i)}
                              isChecked={
                                this.state.checkedIdxList.includes(i)
                                  ? true
                                  : false
                              }
                            ></Checkbox>
                          </Td>
                          <Td>{i + 1}</Td>
                          <Td className="quote_market_body_info_en">
                            <Box align="center">
                              <Text color="black">
                                [{row.it_brand}]
                                <br />
                                {row.it_name}
                              </Text>
                            </Box>
                          </Td>
                          <Td textAlign={"center"}>
                            {Number(row.qty).toLocaleString()}
                          </Td>
                          <Td className="quote_market_number_en">
                            <Box className="quote_market_number_bx">
                              <NumberInput
                                id={row.id}
                                className="quote_market_number_input_en"
                                defaultValue={1}
                                min={1}
                                // 보유재고 보다 일부러 더 요청할수 있도록 막음
                                max={row.qty}
                                step={row.unit_no}
                                onChange={(val) =>
                                  this._handleUpdateData(
                                    row.id,
                                    "target_qty",
                                    val
                                  )
                                }
                                value={row.target_qty.toLocaleString()}
                              >
                                <NumberInputField />
                                <NumberInputStepper>
                                  <NumberIncrementStepper />
                                  <NumberDecrementStepper />
                                </NumberInputStepper>
                              </NumberInput>
                            </Box>
                          </Td>
                          <Td textAlign="center" p="0.25rem !important">
                            <input
                              style={{
                                border: "1px solid #333",
                                borderRadius: "5px",
                                height: "30px",
                                width: "120px",
                                textAlign: "right",
                              }}
                              onChange={(event) =>
                                this._handleUpdateData(
                                  row.id,
                                  "target_price",
                                  event.target.value
                                )
                              }
                              value={
                                row.target_price === null
                                  ? ""
                                  : row.target_price.toLocaleString()
                              }
                            />{" "}
                          </Td>
                          <Td>
                            <FontAwesomeIcon
                              className="cart-trash"
                              icon={faTrash}
                              color="#999"
                              onClick={() => this._deleCartsUnit([row.id])}
                            />
                          </Td>
                        </Tr>
                      ))
                    ) : (
                      <Tr>
                        <Td
                          className="cart-mobile-cart-none"
                          colSpan="7"
                          textAlign={"center"}
                        >
                          Your Quote Cart is empty.{" "}
                        </Td>
                      </Tr>
                    )}
                  </Tbody>
                </Table>
              </CheckboxGroup>
            </Box>
            <Box className="quote_market_table_mobile_en">
              <Box className="quote_market_select_all_en">
                <Checkbox
                  type="checkbox"
                  onChange={(event) => {
                    this._onChangeAll(event);
                  }}
                  defaultChecked={true}
                  isChecked={
                    this.state.checkedIdxList.length ===
                    this.state.allIdxList.length
                      ? true
                      : false
                  }
                >
                  전체선택
                </Checkbox>
              </Box>

              {this.state.cartList.length > 0 ? (
                this.state.cartList.map((row, i) => (
                  <ul>
                    <li className="quote_market_item_en">
                      <Box className="quote_item_tp_en">
                        <Box className="quote_item_chk">
                          <Checkbox
                            id={row.id}
                            name="cart_checked"
                            borderColor="#C4C4C4"
                            defaultChecked={true}
                            onChange={(event) => this._onChangeEach(event, i)}
                            isChecked={
                              this.state.checkedIdxList.includes(i)
                                ? true
                                : false
                            }
                          ></Checkbox>
                        </Box>
                        <Box className="quote_item_del_en">
                          <FontAwesomeIcon
                            className="cart-trash"
                            icon={faTrash}
                            color="#999"
                            onClick={() => this._deleCartsUnit([row.id])}
                          />
                        </Box>
                      </Box>

                      <Box className="quote_item_info_en">
                        <Box className="quote_item_brand_en">
                          <p> [{row.it_brand}]</p>
                        </Box>

                        <Box className="quote_item_name_en">{row.it_name}</Box>
                        <Box className="quote_item_cnt_en">
                          <span>STOCK :</span>
                          <p>{Number(row.qty).toLocaleString()}</p>
                        </Box>
                      </Box>

                      <Box className="quote_item_num_en">
                        <span>QUANTITY :</span>
                        {/* row.qty 가 0이면 1개씩 올라가도록 하고 1개 이상이면 API 에 주어진대로 들어간다 */}
                        <Box className="quote_market_number_bx">
                          <NumberInput
                            id={row.id}
                            className="quote_market_number_input_en"
                            defaultValue={1}
                            min={1}
                            // 보유재고 보다 일부러 더 요청할수 있도록 막음
                            max={row.qty}
                            step={row.unit_no}
                            onChange={(val) =>
                              this._handleUpdateData(row.id, "target_qty", val)
                            }
                            value={row.target_qty.toLocaleString()}
                          >
                            <NumberInputField />
                            <NumberInputStepper>
                              <NumberIncrementStepper />
                              <NumberDecrementStepper />
                            </NumberInputStepper>
                          </NumberInput>
                        </Box>
                      </Box>
                      <Box className="quote_item_prices_en">
                        <span>Target Price : </span>
                        <Box className="quote_item_desired_en">
                          <input
                            onChange={(event) =>
                              this._handleUpdateData(
                                row.id,
                                "target_price",
                                event.target.value
                              )
                            }
                            value={
                              row.target_price === null
                                ? ""
                                : row.target_price.toLocaleString()
                            }
                          />{" "}
                        </Box>
                      </Box>
                    </li>
                  </ul>
                ))
              ) : (
                <Box className="quote_market_no_items">
                  견적바구니에 담긴 상품이 없습니다.
                </Box>
              )}
            </Box>
          </Center>
          <Box className="quote_market_del_en">
            <Box>
              <Button
                onClick={() =>
                  this._deleteCartSelect(this.state.checkedIdxList)
                }
              >
                Delete{" "}
              </Button>
              <Button
                onClick={() => this._saveCartSelect(this.state.checkedIdxList)}
              >
                {" "}
                Save{" "}
              </Button>
            </Box>
          </Box>
          <Center>
            <Box className="quote_market_btn_en flex-around">
              <Button
                className="cart-view_btn-order flex-center"
                onClick={() => this._checkOut()}
              >
                Submit RFQ
              </Button>
            </Box>
          </Center>
        </Box>
      </BaseLayout>
    );
  }
}
