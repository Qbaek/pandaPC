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
  Link,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Select,
} from "@chakra-ui/react";
import React from "react";
import BaseLayout from "../../components/base_layout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import {
  cutBelowChange,
  getCouponList,
  CaculateDiscount,
} from "../../provider/cart";
import { excelDown } from "../../provider/excel_download";
import { decodeToken } from "../../provider/auth";
import { GetCookie } from "../../provider/common";
import axios from "axios";

const API_URL = process.env.PANDA_API_URL;

export default class CartView extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      allChecked: true,
      vat: 0,
      totalPayPrice: 0,
      reel: 0,
      reelVat: 0,
      discountPrice: 0,
      deliveryCharge: 0,
      checkedCtIdList: [],
      couponList: [],
      couponSelected: "",
      mb_id: "",
      is_member: false,
      biz_type: "",
      except_delivery_price: 0,
      delivery_fee: 0,
      // props 로 내릴 것
      cartList: props?.ssrCart?.cartList || [],
      shipCost: props?.ssrCart?.shipCost || [],
      totalRowPrice: props?.ssrCart?.totalRowPrice || 0,
      totalPrice: props?.ssrCart?.totalPrice || 0,
      reel: props?.ssrCart?.reel || 0,
      allIdxList: props?.ssrCart?.allIdxList || [],
      checkedIdxList: props?.ssrCart?.allIdxList || [],
    };
  }

  async componentDidMount() {
    const userInfo = await decodeToken();
    const { mb_grade, discount, mb_id, biz_type, except_delivery_price } =
      userInfo.payload;

    const isMember = Number(mb_grade) > 1 || Number(discount) > 0;

    this.setState({
      is_member: isMember,
      mb_id,
      biz_type,
      except_delivery_price: Number(except_delivery_price),
    });

    this.setState(
      {
        checkedIdxList: this.state.allIdxList,
      },
      async () => {
        await this._setCheckedData();
        const couponList = await getCouponList();
        this.setState({ couponList });
      }
    );
  }

  _onChangeAll = (e) => {
    const newCheckedIdxList = e.target.checked ? this.state.allIdxList : [];
    this.setState({ checkedIdxList: newCheckedIdxList }, this._setCheckedData);
  };

  _handleQty = (value, index) => {
    const cartList = [...this.state.cartList];
    cartList[index].ct_qty = value;
    this.setState({ cartList });
  };

  _setCheckedData = async () => {
    const { checkedIdxList, cartList, biz_type, vat } = this.state;

    if (checkedIdxList.length > 0) {
      try {
        const res = await axios.post(
          `${API_URL}/api/cart/sum`,
          { idxList: checkedIdxList, cartList },
          {
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${await GetCookie("token")}`,
            },
          }
        );

        const { sumPrice, reel_fee, ct_ids, delivery_fee } = res.data.data;
        const totalPrice =
          biz_type === "BIZ" ? sumPrice : cutBelowChange(sumPrice);
        const totalPayPrice = totalPrice + reel_fee + delivery_fee + vat;

        this.setState(
          {
            checkedCtIdList: ct_ids,
            totalPrice,
            reel: reel_fee,
            totalPayPrice,
            deliveryCharge: delivery_fee,
          },
          () => {
            this._setCouponPrice();
          }
        );
      } catch (error) {
        console.error("Error setting checked data:", error);
      }
    } else {
      this.setState({
        checkedCtIdList: [],
        totalPrice: 0,
        totalPayPrice: 0,
        reel: 0,
        deliveryCharge: 0,
      });
    }
  };

  _onChangeEach = (e, index) => {
    const { checkedIdxList } = this.state;
    const newCheckedIdxList = e.target.checked
      ? [...checkedIdxList, index]
      : checkedIdxList.filter((i) => i !== index);

    this.setState({ checkedIdxList: newCheckedIdxList }, this._setCheckedData);
  };

  _couponSelect = (e) => {
    const selectedOption = e.target.options[e.target.selectedIndex];
    const { method, price } = selectedOption.dataset;
    const cp_no = Number(e.target.value);

    this.setState({ cp_no }, () => {
      let discountPrice = 0;

      if (Number(method) === 2) {
        discountPrice = CaculateDiscount(price, this.state.totalPrice);
      }

      this.setState(
        { discountPrice: Math.floor(discountPrice / 100) * 100 },
        this._setCheckedData
      );
    });
  };

  _cartQtyUpdate = async (index) => {
    const token = await GetCookie("token");
    const {
      ct_qty: purchaseQuantity,
      unit_no: purchaseUnit,
      ct_id,
      is_mall,
    } = this.state.cartList[index];

    if (purchaseQuantity % purchaseUnit !== 0) {
      alert("구매단위에 벗어나는 수량입니다.");
      return;
    }

    let URL = `${API_URL}/api/cart/${ct_id}`;
    if (is_mall === "Y") {
      URL += "?type=inventory";
    }

    try {
      const res = await axios.patch(
        URL,
        { qty: purchaseQuantity },
        {
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data.status === 200) {
        alert("수량변경완료");
        location.reload();
        this._setCouponPrice();
      }
    } catch (error) {
      console.error("Error updating cart quantity:", error);
    }
  };

  _setCouponPrice = async () => {
    const { cp_no, couponList, totalPrice, totalPayPrice } = this.state;
    let discountPrice = 0;

    const selectedCoupon = couponList.find((coupon) => coupon.cp_no === cp_no);
    if (selectedCoupon) {
      const {
        cp_method: method,
        cp_price: price,
        cp_type: type,
      } = selectedCoupon;

      if (method === 2) {
        discountPrice =
          type === 1 ? CaculateDiscount(price, totalPrice) : price;
      }
    }

    this.setState({
      discountPrice,
      totalPayPrice: totalPayPrice - discountPrice,
    });
  };

  _deleteCartSelect = async (ctids) => {
    try {
      const token = await GetCookie("token");
      const URL = `${API_URL}/api/cart/delete?type=carts&ct_ids=${ctids}`;

      const res = await axios.post(
        URL,
        { ct_ids: ctids },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.status === 200) {
        this.setState({ checkedIdxList: [] });
        this._setCouponPrice();
        location.reload();
      } else {
        throw new Error("삭제 처리 중 오류 발생");
      }
    } catch (error) {
      alert(
        "삭제 처리 중 오류가 발생하였습니다. 지속적인 문제 시 판다파츠에 문의바랍니다."
      );
      console.error("Error deleting selected cart items:", error);
    }
  };

  _deleCartsUnit = async (ctids, idx) => {
    try {
      const token = await GetCookie("token");
      const URL = `${API_URL}/api/cart/delete?type=carts&ct_ids=${ctids}`;

      const res = await axios.post(
        URL,
        { ct_ids: ctids },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.status === 200) {
        const checkedIdxList = [...this.state.checkedIdxList];
        checkedIdxList.splice(idx, 1);
        this.setState({ checkedIdxList });
        this._setCouponPrice();
        location.reload();
      } else {
        throw new Error("삭제 처리 중 오류 발생");
      }
    } catch (error) {
      alert(
        "삭제 처리 중 오류가 발생하였습니다. 지속적인 문제 시 판다파츠에 문의바랍니다."
      );
      console.error("Error deleting cart items:", error);
    }
  };

  _checkOut = async () => {
    const { checkedCtIdList, cp_no } = this.state;

    if (checkedCtIdList.length > 0) {
      alert(`${checkedCtIdList.length}개의 상품을 주문합니다.`);

      try {
        const token = await GetCookie("token");
        const res = await axios.patch(
          `${API_URL}/api/cart?type=select`,
          { ct_ids: checkedCtIdList },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (res.data.status === 200) {
          window.location.href = `/order/view?cp_no=${cp_no}`;
        } else {
          throw new Error("주문처리 중 에러 발생");
        }
      } catch (error) {
        alert(
          "주문처리 중 에러가 발생했습니다. 잠시 후 다시 시도 부탁드립니다."
        );
        console.error("Error during checkout:", error);
      }
    } else {
      alert("주문하실 상품을 선택해주세요.");
    }
  };

  _checkFreeDeliveryCharge = async () => {
    const { reel, totalPrice, vat, except_delivery_price, cartList } =
      this.state;
    const totalAmount = reel + totalPrice + vat;

    if (
      totalAmount >= 50000 ||
      except_delivery_price === 1 ||
      totalPrice === 0
    ) {
      return 0;
    }

    const allItemsAreAdditionalPayment = cartList.every((row) =>
      row.cart_it_name.startsWith("추가결제상품")
    );

    if (allItemsAreAdditionalPayment) {
      return 0;
    }

    return 3000;
  };

  _checkDeliveryCharge = async () => {
    const deliveryCharge = await this._checkFreeDeliveryCharge();
    this.setState({ deliveryCharge });
  };

  render() {
    const {
      is_member,
      couponList,
      checkedIdxList,
      allIdxList,
      cartList,
      totalPrice = 0,
      discountPrice = 0,
      reel = 0,
      deliveryCharge = 0,
    } = this.state;

    const vat = Math.round(
      (totalPrice - Math.floor(discountPrice / 100) * 100) * 0.1
    );
    const totalPayPrice =
      totalPrice +
      deliveryCharge +
      reel +
      vat -
      Math.floor(discountPrice / 100) * 100;

    return (
      <BaseLayout>
        <Box className="base_container">
          <Box className="cart_main_banner" clear="both">
            {" "}
            <h3>
              장바구니 <span>주문하실 상품을 선택해주세요.</span>
            </h3>
            <Box className="cart_main_indicate">
              <Box className="active">
                <Box className="cart_main_bx">
                  <img src="../images/icon/cart_main.png" />
                  <p>장바구니</p>
                </Box>
              </Box>
              <Box className="post">
                <Box className="cart_main_bx">
                  <img src="../images/icon/cart_order.png" />
                  <p>주문/결제</p>
                </Box>
              </Box>
              <Box>
                <Box className="cart_main_bx">
                  <img src="../images/icon/cart_done.png" />
                  <p>주문완료</p>
                </Box>
              </Box>
            </Box>
          </Box>

          <Box className="cart_main_head">
            {!is_member && (
              <Box className="cart_main_coupon flex-between">
                <Box className="flex-between">
                  <Text className="cart_main_coupon_num">보유한 쿠폰</Text>
                  <Text color="red">{couponList.length}장</Text>
                </Box>
                <Box>
                  <Select placeholder="쿠폰 선택" onChange={this._couponSelect}>
                    {couponList.length > 0 &&
                      couponList.map((element) => (
                        <option
                          value={element.cp_no}
                          key={element.cp_no}
                          data-method={element.cp_method}
                          data-price={element.cp_price}
                        >
                          {element.cp_id} ({element.cp_subject})
                        </option>
                      ))}
                  </Select>
                </Box>
              </Box>
            )}
            <Box className="cart-header__left flex-between">
              <Text className="cart_main_head_notice">
                실시간 데이터 반영으로 수량과 가격이 변동될 수 있으니, 24시간 내
                결제를 권장합니다.
              </Text>
            </Box>
          </Box>

          <Box className="cart_main_body" mt="2">
            <table className="cart_main_table">
              <colgroup>
                <col width="5%" />
                <col width="5%" />
                <col width="25%" />
                <col width="20%" />
                <col width="20%" />
                <col width="20%" />
                <col width="15%" />
              </colgroup>
              <thead>
                <tr>
                  <th>
                    <Checkbox
                      className="cart-checkbox"
                      onChange={this._onChangeAll}
                      defaultChecked
                      isChecked={checkedIdxList.length === allIdxList.length}
                    />
                  </th>
                  <th>NO</th>
                  <th>상품명</th>
                  <th>단가</th>
                  <th>수량</th>
                  <th>주문금액</th>
                  <th>비고</th>
                </tr>
              </thead>
              <tbody>
                {cartList.length > 0 ? (
                  cartList.map((row, i) => (
                    <tr
                      key={row.ct_id}
                      className={
                        row.it_soldout === 1 &&
                        row.it_maker === "pandaparts" &&
                        row.estimate_no === 0
                          ? "cart_main_table_back_order"
                          : ""
                      }
                    >
                      <td>
                        <Checkbox
                          id={row.ct_id}
                          name="cart_checked"
                          borderColor="#C4C4C4"
                          defaultChecked
                          onChange={(event) => this._onChangeEach(event, i)}
                          isChecked={checkedIdxList.includes(i)}
                        />
                      </td>
                      <td textAlign="center">{i + 1}</td>
                      <td className="cart-product-info cart_main_body_info">
                        <Box textAlign="center">
                          {row.detail_link !== "not" ? (
                            <Link href={row.detail_link}>
                              <Image
                                boxSize="50px"
                                src={
                                  row.it_img1 && row.it_img1.startsWith("https")
                                    ? row.it_img1
                                    : "/images/no_img.png"
                                }
                                marginTop="25px"
                              />
                            </Link>
                          ) : (
                            <Image
                              boxSize="50px"
                              src={
                                row.it_img1 && row.it_img1.startsWith("https")
                                  ? row.it_img1
                                  : "/images/no_img.png"
                              }
                              marginTop="25px"
                            />
                          )}
                        </Box>
                        <Box className="cart_main_body_names">
                          <Text color="black">
                            [{row.it_brand ? row.it_brand : row.it_model}]
                            <br />
                            {row.it_name}
                          </Text>
                          <Text>
                            유통사 : {row.it_maker_v} ({row.packaging})
                          </Text>
                          {/* 백오더 & 판다파츠 & 장바구에서 넣을 경우(견적X)일 경우 */}
                          {row.it_soldout === 1 &&
                          row.it_maker === "pandaparts" &&
                          row.estimate_no === 0 ? (
                            <Text>재고 : 0</Text>
                          ) : (
                            <Text>
                              재고 : {Number(row.qty).toLocaleString()}
                            </Text>
                          )}
                        </Box>
                      </td>
                      <td textAlign="center">
                        {Number(row.ct_unit_price).toLocaleString()}원
                      </td>
                      <td textAlign="center">
                        <Box className="cart_main_body_cnt">
                          <NumberInput
                            id={row.ct_id}
                            className="cart-number-input"
                            defaultValue={row.ct_qty}
                            min={row.moq}
                            max={row.qty}
                            step={row.unit_no}
                            onChange={(val) => this._handleQty(val, i)}
                            value={row.ct_qty.toLocaleString()}
                          >
                            <NumberInputField />
                            <NumberInputStepper>
                              <NumberIncrementStepper />
                              <NumberDecrementStepper />
                            </NumberInputStepper>
                          </NumberInput>
                        </Box>
                        <Box className="cart_main_cnt_change">
                          <Button
                            size="sm"
                            onClick={() => this._cartQtyUpdate(i)}
                          >
                            변경
                          </Button>
                        </Box>
                      </td>
                      <td textAlign="center" p="0.25rem !important">
                        {row.ct_price.toLocaleString()}원
                      </td>
                      <td textAlign="center">
                        <FontAwesomeIcon
                          className="cart-trash"
                          icon={faTrash}
                          color="#999"
                          onClick={() => this._deleCartsUnit([row.ct_id], i)}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="cart_main_no_items" colSpan="7">
                      장바구니에 담긴 상품이 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <Box className="cart_main_table_mobile">
              <Box className="cart_main_select_all">
                <Checkbox
                  type="checkbox"
                  onChange={this._onChangeAll}
                  defaultChecked
                  isChecked={checkedIdxList.length === allIdxList.length}
                >
                  전체선택
                </Checkbox>
              </Box>
              <Box className="cart_main_body_mobile">
                <ul>
                  {cartList.length > 0 ? (
                    cartList.map((row, i) => (
                      <li
                        key={row.ct_id}
                        className={
                          row.it_soldout === 1 &&
                          row.it_maker === "pandaparts" &&
                          row.estimate_no === 0
                            ? "cart_main_table_back_order cart_main_table_item"
                            : "cart_main_table_item"
                        }
                      >
                        <Box className="cart_item_tp">
                          <Box className="cart_item_chk">
                            <Checkbox
                              id={row.ct_id}
                              name="cart_checked"
                              borderColor="#C4C4C4"
                              defaultChecked
                              onChange={(event) => this._onChangeEach(event, i)}
                              isChecked={checkedIdxList.includes(i)}
                            />
                          </Box>

                          <Box className="cart_item_del">
                            <FontAwesomeIcon
                              className="cart-trash"
                              icon={faTrash}
                              color="#999"
                              onClick={() =>
                                this._deleCartsUnit([row.ct_id], i)
                              }
                            />
                          </Box>
                        </Box>

                        <Box className="cart_item_info">
                          <Box className="cart_item_img">
                            {row.detail_link !== "not" ? (
                              <Link href={row.detail_link}>
                                <Image
                                  boxSize="50px"
                                  src={
                                    row.it_img1 &&
                                    row.it_img1.startsWith("https")
                                      ? row.it_img1
                                      : "/images/no_img.png"
                                  }
                                />
                              </Link>
                            ) : (
                              <Image
                                boxSize="50px"
                                src={
                                  row.it_img1 && row.it_img1.startsWith("https")
                                    ? row.it_img1
                                    : "/images/no_img.png"
                                }
                              />
                            )}
                          </Box>
                          <Box className="cart_item_names">
                            <span className="cart_item_brand">
                              [{row.it_brand ? row.it_brand : row.it_model}]
                            </span>
                            <p className="cart_item_name">{row.it_name}</p>
                            <Box className="cart_item_company">
                              <span> 유통사 :</span>
                              <p> {row.it_maker_v}</p>
                            </Box>

                            <Box className="cart_item_package">
                              <span>Package :</span>
                              <p>{row.packaging}</p>
                            </Box>
                            <Box className="cart_item_cnt">
                              <span>재고: </span>
                              {row.it_soldout === 1 &&
                              row.it_maker === "pandaparts" &&
                              row.estimate_no === 0 ? (
                                <strong>0</strong>
                              ) : (
                                <strong>
                                  {" "}
                                  {Number(row.qty).toLocaleString()}
                                </strong>
                              )}
                            </Box>

                            {/* 백오더 & 판다파츠 & 장바구에서 넣을 경우(견적X)일 경우 */}
                          </Box>
                        </Box>
                        <Box className="cart_item_change">
                          <Box className="cart_item_unit">
                            <span>단가 :</span>
                            <p>
                              {Number(row.ct_unit_price).toLocaleString()}원
                            </p>
                          </Box>
                          <Box className="cart_item_num">
                            <Box className="cart_main_body_cnt">
                              <NumberInput
                                id={row.ct_id}
                                className="cart-number-input"
                                defaultValue={row.ct_qty}
                                min={row.moq}
                                max={row.qty}
                                step={row.unit_no}
                                onChange={(val) => this._handleQty(val, i)}
                                value={row.ct_qty.toLocaleString()}
                              >
                                <NumberInputField />
                                <NumberInputStepper>
                                  <NumberIncrementStepper />
                                  <NumberDecrementStepper />
                                </NumberInputStepper>
                              </NumberInput>
                            </Box>
                            <Box className="cart_main_cnt_change">
                              <Button
                                size="sm"
                                onClick={() => this._cartQtyUpdate(i)}
                              >
                                변경
                              </Button>
                            </Box>
                          </Box>
                        </Box>
                        <Box className="cart_item_total">
                          <span>총 금액 :</span>
                          <p> {row.ct_price.toLocaleString()}원</p>
                        </Box>
                      </li>
                    ))
                  ) : (
                    <ul>
                      <Box className="cart_main_no_items" colSpan="7">
                        장바구니에 담긴 상품이 없습니다.
                      </Box>
                    </ul>
                  )}
                </ul>
              </Box>
            </Box>
          </Box>

          <Box className="cart_main_del">
            <Button
              onClick={() => this._deleteCartSelect(this.state.checkedCtIdList)}
            >
              선택한 상품 삭제
            </Button>
            <Text>
              장바구니에 담긴 상품은 최대 3일간 보관됩니다.(회원 기준)
            </Text>
          </Box>

          <Box className="cart_main_calculate_items">
            <Box>
              <Box className="cart_main_order_price">
                <p className="cart_main_price_index">주문금액</p>
                <p className="cart_main_price_result">
                  {totalPrice.toLocaleString()} <b>원</b>
                </p>
                <span>(100원미만 절삭)</span>
                <b className="cart_main_price_symbol">+</b>
              </Box>
              <Box className="cart_main_coupon_fee">
                <p className="cart_main_price_index">쿠폰할인</p>
                <p className="cart_main_price_result">
                  {(Math.floor(discountPrice / 100) * 100).toLocaleString()}{" "}
                  <b>원</b>
                </p>
                <b className="cart_main_price_symbol">+</b>
              </Box>
              <Box className="cart_main_tax_fee">
                <p className="cart_main_price_index">부가세</p>
                <p className="cart_main_price_result">
                  {vat.toLocaleString()} <b>원</b>
                </p>
                <b className="cart_main_price_symbol">+</b>
              </Box>
              <Box className="cart_main_reel_fee">
                <p className="cart_main_price_index">Reel 비용</p>
                <p className="cart_main_price_result">
                  {(reel || 0).toLocaleString()} <b>원</b>
                </p>
                <b className="cart_main_price_symbol">+</b>
              </Box>
              <Box className="cart_main_delivery_fee">
                <p className="cart_main_price_index">배송비</p>
                <p className="cart_main_price_result">
                  {deliveryCharge.toLocaleString()} <b>원</b>
                </p>
                <b className="cart_main_price_symbol">=</b>
              </Box>
              <Box className="cart_main_total_price">
                <p className="cart_main_price_index">결제예정금액</p>
                <p className="cart_main_price_result">
                  {totalPayPrice.toLocaleString()} <b>원</b>
                </p>
              </Box>
            </Box>
          </Box>
          <Center className="cart-result-list" mt="2">
            <Box className="cart_main_print_btns flex-between">
              <Box className="cart-result-list__btn-box flex-around">
                <Button
                  className="cart_paper_print_btn"
                  marginRight={2}
                  onClick={() =>
                    window.open(
                      `/user/estimate?type=cart&ct_ids=${
                        this.state.checkedCtIdList
                      }&cp_price=${Math.floor(discountPrice / 100) * 100 ?? 0}`,
                      "_blank",
                      "width=850, height=600, menubar=no, status=no, toolbar=no"
                    )
                  }
                >
                  견적서 출력
                </Button>
                <Button
                  className="cart_paper_print_btn"
                  marginRight={2}
                  onClick={() =>
                    window.open(
                      `/user/estimate?type=invoice&ct_ids=${
                        this.state.checkedCtIdList
                      }&cp_price=${Math.floor(discountPrice / 100) * 100 ?? 0}`,
                      "_blank",
                      "width=850, height=600, menubar=no, status=no, toolbar=no"
                    )
                  }
                >
                  거래명세서 출력
                </Button>
                <Button
                  className="cart_paper_print_btn"
                  marginRight={2}
                  onClick={() =>
                    excelDown(
                      "cart",
                      this.state.checkedCtIdList,
                      Math.floor(discountPrice / 100) * 100 ?? 0
                    )
                  }
                >
                  엑셀 다운로드
                </Button>
              </Box>
            </Box>
          </Center>
          <Center>
            <Box className="cart_main_order_btn flex-around">
              <Link href="/">
                <Box className="cart_main_go_main flex-center">
                  쇼핑 계속하기
                </Box>
              </Link>
              <Button
                className="cart_main_go_order flex-center"
                onClick={this._checkOut}
              >
                주문하기
              </Button>
            </Box>
          </Center>
        </Box>
      </BaseLayout>
    );
  }
}
// --- pages 컴포넌트 하단에 추가 ---
// Server-Side Rendering: 장바구니 데이터 미리 불러오기
export async function getServerSideProps(context) {
  const { req, res } = context;
  const { cookies } = req || {};
  const token = cookies?.token || "";

  // 기본 빈 값(안전한 기본형)
  const emptyProps = {
    ssrCart: {
      cartList: [],
      shipCost: [],
      totalPrice: 0,
      reel: 0,
      totalRowPrice: 0,
      allIdxList: [],
    },
    ssrError: null, // 필요시 화면에서 참고 가능
  };

  try {
    // 서버에서 바로 장바구니 조회
    const resp = await axios.get(`${process.env.PANDA_API_URL}/api/cart`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    // API 응답 검증
    if (resp?.data?.status !== 200) {
      return {
        props: { ...emptyProps, ssrError: `BAD_STATUS` },
      };
    }

    const data = resp.data.data || {};

    // 질문에 주신 클라이언트 코드와 동일한 값들을 서버에서 구성
    const cartList = data.lists || [];
    const shipCost = data.ship_cost || [];
    const totalPrice = data.cart_total_price || 0;
    const reel = data.reel_fee || 0;

    // biz_type(BIZ 여부)에 따른 절삭은 클라이언트에서 토큰 decode 후 분기하던 로직이라
    // 서버에선 우선 원시 합계(totalPrice) 기준으로 내려보냅니다.
    // (클라이언트에서 biz_type 확인 후 필요 시 cutBelowChange 적용 가능)
    // componentDidMount 하단 코드에서 재 계산을 하기 때문에 서버사이드에서 다시 계산할 필요는 없다
    // _setCheckedData = async () => {
    //   const { checkedIdxList, cartList, biz_type, vat } = this.state;

    //   if (checkedIdxList.length > 0) {
    //     try {
    //       const res = await axios.post(
    //         `${API_URL}/api/cart/sum`,
    //         { idxList: checkedIdxList, cartList },
    //         {
    //           headers: {
    //             "content-type": "application/json",
    //             Authorization: `Bearer ${await GetCookie("token")}`,
    //           },
    //         }
    //       );

    //       const { sumPrice, reel_fee, ct_ids, delivery_fee } = res.data.data;
    //       const totalPrice =
    //         biz_type === "BIZ" ? sumPrice : cutBelowChange(sumPrice);
    //       const totalPayPrice = totalPrice + reel_fee + delivery_fee + vat;
    const totalRowPrice = totalPrice;

    // 전체 인덱스 목록
    const allIdxList = cartList.map((_, index) => index);

    const ssrCart = {
      cartList,
      shipCost,
      totalPrice,
      reel,
      totalRowPrice,
      allIdxList,
    };
    // 필요한 초기 계산치들을 묶어서 내려줍니다.
    return { props: { ssrCart, ssrError: null } };
  } catch (error) {
    console.error(
      "SSR 장바구니 조회 오류:",
      error?.response?.data || error.message
    );
    return { props: { ...emptyProps, ssrError: "FETCH_ERROR" } };
  }
}
