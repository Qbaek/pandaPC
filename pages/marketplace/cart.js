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
import BaseLayout from "../../components/base_layout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { GetCookie } from "../../provider/common";
import { isLoginCheck } from "../../provider/auth";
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

  // 수량이 0으로 오는 경우
  _getQtyValue = (qty) => {
    return qty === 0 ? 1 : qty;
  };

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
  //장바구니 앞에 선택박스로 삭제
  //[TODO] 견적바구니 개수 올라가게 할 것
  _deleteCartSelect = async (checkedIdxList) => {
    if (checkedIdxList.length === 0) {
      alert("삭제할 상품을 선택해주세요. ");
      return;
    }
    const body = [];
    for (const row of checkedIdxList) {
      body.push({
        id: this.state.cartList[row].id,
      });
    }
    if (confirm("삭제하시겠습니까?") === true) {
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
          "삭제 처리중 오류가 발생하였습니다. 지속적인 문제시 판다파츠에 문의바랍니다. "
        );
        return;
      }
    }
  };
  _saveCartSelect = async (checkedIdxList) => {
    if (checkedIdxList.length === 0) {
      alert("저장할 상품을 선택해주세요. ");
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
    if (confirm("저장하시겠습니까?") === true) {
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
          "저장 처리중 오류가 발생하였습니다. 지속적인 문제시 판다파츠에 문의바랍니다. "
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
    if (confirm("삭제하시겠습니까?") === true) {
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
          "삭제 처리중 오류가 발생하였습니다. 지속적인 문제시 판다파츠에 문의바랍니다. "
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

  // 전화번호 문자, 특수문자 막기
  _checkPhoneNumber = async (e) => {
    const special = /[\s\{\}\[\]\/?.,;:|\)*~`!^\_+<>@\#$%&\\\=\(\'\"]/g;
    const character = /[a-z|ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g;
    const ele = e.target;

    if (special.test(ele.value)) {
      ele.value = ele.value.replace(special, "");
      alert("특수문자는 입력할 수 없습니다.");
      this._changeBlank();
    } else if (character.test(ele.value)) {
      ele.value = ele.value.replace(character, "");
      alert("문자는 입력할 수 없습니다.");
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

  //견적요청 하기
  _checkOut = async () => {
    if (this.state.checkedIdxList.length === 0) {
      alert("견적 상품을 선택해주세요.");
      return;
    }

    if (
      this.state.user.mb_tel === "" ||
      this.state.user.mb_tel === undefined ||
      this.state.user.mb_tel === null
    ) {
      alert("연락처를 입력하세요.");
      return;
    }

    if (this.state.checkedIdxList.length > 0) {
      if (
        confirm(
          this.state.checkedIdxList.length + "개의 상품을 문의하시겠습니까?"
        ) === true
      ) {
        // 실제 g5_shop_quote 에 저장이 되고 나서 컴바인봇 문의하기 진행한다.
        const result = await this._requestCombineBot();
        if (result.data.status === 201) {
          // 현재 입력된 값을 저장한다.
          const res = await this._saveInputData(result.data.data.es_id);
          if (res.data.status === 200) {
            alert("견적요청 등록에 성공하였습니다.");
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
        } else {
          alert(
            "견적요청 중 오류가 발생하였습니다. 지속적인 문제시 판다파츠에 문의바랍니다. "
          );
        }
      }
    } else {
      alert("견적요청하실 상품을 선택해주세요");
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
  render() {
    return (
      <BaseLayout>
        <Box className="base_container">
          <Box className="quote_market_banner" clear="both">
            {" "}
            <h3>견적바구니</h3>
            <Box className="quote_market_indicate">
              <Box className="active">
                <Box className="quote_market_bx">
                  <img src="../images/icon/quote_cart.png" />
                  <p>견적바구니</p>
                </Box>
              </Box>
              <Box>
                <Box className="quote_market_bx">
                  <img src="../images/icon/complete_quote.png" />
                  <p>견적완료</p>
                </Box>
              </Box>
            </Box>
          </Box>
          <Box className="quote_market_head flex-between">
            <Text>
              견적요청 후 영업시간 기준 12시간 이내에 연락드릴 예정입니다.
            </Text>
          </Box>
          <div className="quote_market_content">
            <div>
              <table>
                <tbody>
                  <tr>
                    <th>
                      <span>■</span>이메일
                    </th>
                    <td>
                      <input value={this.state.user?.mb_email || ""} disabled />
                    </td>
                  </tr>
                  <tr>
                    <th>
                      <span>■</span>연락처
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
          <Box className="quote_market_body" mt="2">
            <table className="quote_market_table">
              <colgroup>
                <col width="5%" />
                <col width="5%" />
                <col width="30%" />
                <col width="17.5%" />
                <col width="15%" />
                <col width="17.5%" />
                <col width="5%" />
              </colgroup>
              <thead>
                <tr>
                  <th>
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
                  </th>
                  <th>NO</th>
                  <th>상품명</th>
                  <th>보유재고</th>
                  <th>견적수량</th>
                  <th>희망가격</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {this.state.cartList.length > 0 ? (
                  this.state.cartList.map((row, i) => (
                    <tr>
                      <td>
                        <Checkbox
                          id={row.id}
                          name="cart_checked"
                          borderColor="#C4C4C4"
                          defaultChecked={true}
                          onChange={(event) => this._onChangeEach(event, i)}
                          isChecked={
                            this.state.checkedIdxList.includes(i) ? true : false
                          }
                        ></Checkbox>
                      </td>
                      <td>{i + 1}</td>
                      <td className="quote_market_body_info">
                        <Box align="center">
                          <Text color="black">
                            [{row.it_brand}]
                            <br />
                            {row.it_name}
                          </Text>
                        </Box>
                      </td>
                      <td textAlign={"center"}>
                        {Number(row.qty).toLocaleString()}
                      </td>
                      <td className="quote_market_number">
                        {/* row.qty 가 0이면 1개씩 올라가도록 하고 1개 이상이면 API 에 주어진대로 들어간다 */}
                        <Box className="quote_market_number_bx">
                          {row.qty === 0 ? (
                            <NumberInput
                              id={row.id}
                              className="quote_market_number_input"
                              defaultValue={1}
                              min={1}
                              onChange={(val) =>
                                this._handleUpdateData(
                                  row.id,
                                  "target_qty",
                                  val
                                )
                              }
                              float="left"
                              value={row.target_qty.toLocaleString()}
                            >
                              <NumberInputField />
                              <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                              </NumberInputStepper>
                            </NumberInput>
                          ) : (
                            <NumberInput
                              id={row.id}
                              className="quote_market_number_input"
                              defaultValue={this._getQtyValue(row.target_qty)}
                              min={this._getQtyValue(row.it_buy_min_qty)}
                              // max={row.qty} 최대치 한계를 없엠 기존에는 보유 재고만큼만 요청
                              step={this._getQtyValue(row.it_buy_max_qty)}
                              onChange={(val) =>
                                this._handleUpdateData(
                                  row.id,
                                  "target_qty",
                                  val
                                )
                              }
                              value={this._getQtyValue(
                                row.target_qty
                              ).toLocaleString()}
                            >
                              <NumberInputField />
                              <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                              </NumberInputStepper>
                            </NumberInput>
                          )}
                        </Box>
                      </td>
                      <td>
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
                        원
                      </td>
                      <td textAlign="center">
                        <FontAwesomeIcon
                          className="cart-trash"
                          icon={faTrash}
                          color="#999"
                          onClick={() => this._deleCartsUnit([row.id])}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      className="cart-mobile-cart-none"
                      colSpan="7"
                      textAlign={"center"}
                    >
                      견적바구니에 담긴 상품이 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <Box className="quote_market_table_mobile">
              <Box className="quote_market_select_all">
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
                    <li className="quote_market_item">
                      <Box className="quote_item_tp">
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
                        <Box className="quote_item_del">
                          <FontAwesomeIcon
                            className="cart-trash"
                            icon={faTrash}
                            color="#999"
                            onClick={() => this._deleCartsUnit([row.id])}
                          />
                        </Box>
                      </Box>

                      <Box className="quote_item_info">
                        <Box className="quote_item_brand">
                          <p> [{row.it_brand}]</p>
                        </Box>

                        <Box className="quote_item_name">{row.it_name}</Box>
                        <Box className="quote_item_cnt">
                          <span>보유재고 :</span>
                          <p>{Number(row.qty).toLocaleString()}</p>
                        </Box>
                      </Box>

                      <Box className="quote_item_num">
                        <span>견적수량 :</span>
                        {/* row.qty 가 0이면 1개씩 올라가도록 하고 1개 이상이면 API 에 주어진대로 들어간다 */}
                        <Box className="quote_market_number_bx">
                          {row.qty === 0 ? (
                            <NumberInput
                              id={row.id}
                              className="quote_market_number_input"
                              defaultValue={1}
                              min={1}
                              onChange={(val) =>
                                this._handleUpdateData(
                                  row.id,
                                  "target_qty",
                                  val
                                )
                              }
                              float="left"
                              value={row.target_qty.toLocaleString()}
                            >
                              <NumberInputField />
                              <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                              </NumberInputStepper>
                            </NumberInput>
                          ) : (
                            <NumberInput
                              id={row.id}
                              className="quote_market_number_input"
                              defaultValue={this._getQtyValue(row.target_qty)}
                              min={this._getQtyValue(row.it_buy_min_qty)}
                              // max={row.qty} 최대치 한계를 없엠 기존에는 보유 재고만큼만 요청
                              step={this._getQtyValue(row.it_buy_max_qty)}
                              onChange={(val) =>
                                this._handleUpdateData(
                                  row.id,
                                  "target_qty",
                                  val
                                )
                              }
                              value={this._getQtyValue(
                                row.target_qty
                              ).toLocaleString()}
                            >
                              <NumberInputField />
                              <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                              </NumberInputStepper>
                            </NumberInput>
                          )}
                        </Box>
                      </Box>
                      <Box className="quote_item_prices">
                        <span>희망가격 : </span>
                        <Box className="quote_item_desired">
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
                          <span>원</span>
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
          </Box>

          <Box className="quote_market_del">
            <Box>
              <Button
                onClick={() =>
                  this._deleteCartSelect(this.state.checkedIdxList)
                }
              >
                {" "}
                삭제
              </Button>
              <Button
                onClick={() => this._saveCartSelect(this.state.checkedIdxList)}
              >
                저장
              </Button>
            </Box>

            {/* <Box className="cart-delete-box__tel">
              <Text>
                <span>■</span>전화번호
              </Text>
              <input />
            </Box> */}
          </Box>
          <Center>
            <Box className="quote_market_btn flex-around">
              <Button
                className="cart-view_btn-order flex-center"
                onClick={() => this._checkOut()}
              >
                견적요청
              </Button>
            </Box>
          </Center>
        </Box>
      </BaseLayout>
    );
  }
}
