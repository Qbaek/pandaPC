import {
  Box,
  Input,
  Button,
  Stack,
  Textarea,
  Center,
  SimpleGrid,
  Heading,
  Flex,
  Spacer,
  Radio,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Image,
  Link,
  Text,
  Alert,
  AlertIcon,
  RadioGroup,
  Checkbox,
} from "@chakra-ui/react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
} from "@chakra-ui/react";
import React, { useState, useEffect } from "react";
import BaseLayout from "../../components/base_layout";
import { GetCookie, SetCookie } from "../../provider/common";
import { getUserInfo } from "../../provider/auth";
import {
  vat,
  checkPayType,
  checkPayMID,
  cutBelowChange,
} from "../../provider/cart";
import { PaymentCreate, makeSignature } from "../../provider/order";
import DaumPostcode from "react-daum-postcode";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { formatDistance, subDays } from "date-fns";
import axios from "axios";
import { useRouter, withRouter } from "next/router";
import { Numeral } from "numeral";

// 전역변수
const API_URL = process.env.PANDA_API_URL;
//결제를 위해 실행되는 위치 설정
let PANDA_URL;
if (process.env.NODE_ENV === "development") {
  PANDA_URL = process.env.PANDA_TEST_URL;
} else {
  PANDA_URL = process.env.PANDA_LIVE_URL;
}
var numeral = require("numeral");

export default withRouter(
  class OrderView extends React.Component {
    constructor(props) {
      super(props);
      //Buffer.from(props.router.query.cp_no, "base64").toString("utf8")
      this.state = {
        cp_no: props.router.query.cp_no,
        od_id: props.router.query.od_id,
        orderList: [],
        //DB테이블과 변수명을 맞춤
        od_name: "", //주문자명
        od_tel: "", //주문자 연락처
        od_b_name: "", //수령자명
        od_b_hp: "", //수령자 연락처
        od_email: "", //이메일
        od_b_addr1: "", //배송지 1
        od_b_addr2: "", //배송지 2
        od_settle_case: "신용카드",
        od_send_cost: 0, //배송비
        od_delivery_memo: "", //배송 메모
        od_memo: "", //기타 요청사항
        od_purchase_order_no: "", //자체 인보이스 번호 (구매주문번호, 발주서번호)
        od_receipt_point: 0, //사용 포인트
        od_send_coupon: +props.router.query.cp_no, //사용 쿠폰
        od_pwd: "", //주문 비밀번호 (비회원용)
        modalShow: false, //모달창 쇼 여부
        cart_total_price: 0, //
        all_price: 0, //총 주문금액
        pay_price: 0, //결제 금액
        total_price: 0, //주문금액 상세
        is_login: 0,
        reel_fee: 0,
        od_b_addr1_eng: "",
        od_test: 0,
        //후불결제, 세금계산서 선발행 추가 정보 저장
        companyName: "",
        companyNo: "",
        companyCeo: "",
        companyType: "",
        companyKind: "",
        impName: "",
        impEmail: "",
        proof_type: "",
        od_payment_date: "",
        od_payment_text: "납기요청일",
        taxbill_first: 0,
        mb_level: 0,
        mb_credit: 0,
        mb_freeDelFee: 0,
        mb_point: 0,
        isPurchase: 0,
        makeSignature: "",
        discount: 0,
        vat: 0,
        biz_type: "",
        gopaymethod: "card",
        ini: {
          mid: process.env.INI_MID1,
          mkey: process.env.INI_MKEY1,
        },
        backorder: "",
      };
    }

    async componentDidMount() {
      const token = await GetCookie("token");
      const isLogin = await GetCookie("isLogin");
      const userInfo = await getUserInfo();

      if (userInfo) {
        //회원 레벨 반영
        this.setState({ mb_level: userInfo.mb_level });
        //회원 신용여부 반영
        this.setState({ mb_credit: Number(userInfo.mb_2) });
        this.setState({ mb_point: Number(userInfo.mb_point) });
        this.setState({ mb_freeDelFee: Number(userInfo.mb_7) });
        this.setState({ biz_type: userInfo.mb_3 });
      }
      this._getSelectedCart();
      this._getLastOrderInfo(isLogin);
      this._checkTotalPrice();
      //timestamp적용
      this.setState({ timestamp: new Date().getTime() });
    }

    _changePaymethod = async (event) => {
      this.setState({ od_settle_case: event });

      // 신용거래 -> 선발행이 필요 없는 상태값 0, but 세금계산서 항목은 필요한 경우
      // 기타 세금계산서를 필요로 하는 선발행, 후불결제, 에스크로 등은 상태값이 1
      // taxbill_first는 is_type으로 master로 넘어간다.
      if (
        event == "신용카드" ||
        event == "비인증" ||
        event == "카카오페이" ||
        event == "PAYCO"
      ) {
        this.setState({ proof_type: "" });
        this.setState({ taxbill_first: 0 });
      }
      if (
        event == "신용거래" ||
        event == "후불결제" ||
        event == "가상계좌" ||
        event == "에스크로"
      ) {
        this.setState({ proof_type: "세금계산서" });
        this.setState({ taxbill_first: 0 });
      }
      if (event == "선발행") {
        this.setState({ proof_type: "세금계산서" });
        this.setState({ taxbill_first: 1 });
      }

      // 달력(캘린더) 이용 결제수단 제목 변경
      if (event == "후불결제") {
        this.setState({ od_payment_text: "결제예정일" });
      } else {
        this.setState({ od_payment_text: "납기요청일" });
      }

      //비인증 결제처리를 위해서 결제 키 변경
      const ini = await checkPayMID(event);
      this.setState({ ini: ini });
    };

    _changeProof = (event) => {
      this.setState({ proof_type: event });
    };

    _handleChange = async (e) => {
      //값을 무조건 선반영함
      this.setState(
        {
          [e.target.name]: e.target.value,
        },
        () => {
          if (e.target.name === "od_receipt_point") {
            this._checkTotalPrice();
          }
        }
      );
    };

    _handleBlur = async () => {
      const re_point = Math.floor(this.state.od_receipt_point / 100) * 100;
      this.setState({ od_receipt_point: re_point });
    };

    _handleWord(event) {
      const special = /[^0-9a-zA-Z]/g;
      const character = /[a-z|ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g;
      const ele = event.target;

      if (special.test(ele.value)) {
        ele.value = ele.value.replace(special, "");
        alert("특수문자는 입력할 수 없습니다.");
        this.setState({ od_receipt_point: 0 });
      } else if (character.test(ele.value)) {
        ele.value = ele.value.replace(character, "");
        alert("문자는 입력할 수 없습니다.");
        this.setState({ od_receipt_point: 0 });
      }
    }

    _changeEmail = async (e) => {
      await this.setState({
        od_email: e.target.value,
      });
    };

    _setPaymentDate = (date) => {
      // UTC로 변환
      const csutomDate = new Date(date);
      // 한국 표준시로 변환
      const koreaDate = new Date(csutomDate.getTime() + 9 * 60 * 60 * 1000);
      this.setState({ od_payment_date: koreaDate });
    };

    // 주문 리스트 불러오기
    _getSelectedCart = async () => {
      const URL = API_URL + "/api/cart?type=selected&cp_no=" + this.state.cp_no;
      const token = await GetCookie("token");
      const res = await axios.get(URL, {
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ` + token,
        },
      });
      if (res.data.status != 200) {
        alert(res.data.msg);
      } else {
        const data = res.data.data;

        const datas = data.lists;
        let body = [];
        for (const row of datas) {
          body.push(row.it_soldout);
        }
        let countSoldOut = body.filter((element) => 1 === element).length;

        if (this.state.biz_type == "") {
          //전체 카트 리스트 전달
          // if (data.lists.length === 0) {
          //   alert("잘못된 페이지 접근입니다. 장바구니 페이지로 이동합니다.");
          //   //선택된 상품이 없을 경우 장바구니 페이지로 이동
          //   window.location.replace("/cart/view");
          // }
          //카트리스트 반영
          await this.setState({
            cart_total_price: cutBelowChange(data.cart_total_price),
          });
        } else {
          await this.setState({
            cart_total_price: data.cart_total_price,
          });
        }
        await this.setState({ orderList: data.lists });
        await this.setState({ od_send_cost: data.delivery_fee });
        await this.setState({ total_price: data.total_price });
        await this.setState({ is_login: data.is_login });
        await this.setState({ reel_fee: data.reel_fee });
        await this.setState({ discount: data.discount });
        await this.setState({ backorder: countSoldOut });

        this._checkTotalPrice();
      }
    };

    // 접속자 정보를 가져오는 함수
    _getLastOrderInfo = async (isLogin) => {
      try {
        if (Number(isLogin) === 1) {
          const token = await GetCookie("token");
          const URL = process.env.MASTER_URL + "/api/v2/order?type=last_order";
          const res = await axios.get(URL, {
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ` + token,
            },
          });

          if (res.data.status === 200) {
            const data = res.data.data;
            this.setState({ od_name: data.od_name });
            this.setState({ od_tel: data.od_tel });
            this.setState({ od_b_name: data.od_name });
            this.setState({ od_b_tel: data.od_tel });
            this.setState({ od_email: data.od_email });
            this.setState({ od_b_addr1: data.od_b_addr1 });
            this.setState({ od_b_addr2: data.od_b_addr2 });

            //세금계산서 발행 데이터가 있으면 해당 데이터를 강제로 채움
            if (data.taxbill) {
              const taxbill = data.taxbill;
              this.setState({ companyName: taxbill.name });
              this.setState({ companyNo: taxbill.no });
              this.setState({ companyCeo: taxbill.ceo });
              this.setState({ companyType: taxbill.type });
              this.setState({ companyKind: taxbill.kind });
              this.setState({ impName: taxbill.name });
              this.setState({ impEmail: taxbill.email });
            }
          }
        }
      } catch (e) {
        console.log("error", e);
      }
    };

    _handleComplete = (data) => {
      let fullAddress = data.address;
      this.setState({ od_b_addr1: fullAddress });
      this._modalClose();
    };

    _payReady = async () => {
      //기본 정보 검증
      //필수값 검증
      if (this.state.od_name === "") {
        alert("주문자 이름을 입력해주세요");
        return false;
      }
      if (this.state.od_tel === "") {
        alert("주문자 연락처를 입력해주세요 ");
        return false;
      }
      if (this.state.od_email === "") {
        alert("주문자 이메일을 입력해주세요");
        return false;
      }
      if (this.state.od_b_name === "") {
        alert("받는분 이름을 입력해주세요");
        return false;
      }
      if (this.state.od_b_tel === "") {
        alert("받는분 연락처를 입력해주세요");
        return false;
      }
      if (this.state.od_b_addr1 === "") {
        alert("주소를 선택해주세요");
        return false;
      }
      if (this.state.od_b_addr2 === "") {
        alert("상세주소를 입력해주세요");
        return false;
      }

      if (this.state.proof_type === "세금계산서") {
        //선발행이나 후불결제일 경우에 세금계산서 발행용 데이터 검증
        if (this.state.companyName === "") {
          alert("계산서 발행용 회사명을 입력해주세요");
          return false;
        }
        if (this.state.companyNo === "") {
          alert("계산서 발행용 사업자번호를 입력해주세요");
          return false;
        }
        if (this.state.companyCeo === "") {
          alert("계산서 발행용 대표자명을 입력해주세요");
          return false;
        }
        if (this.state.companyType === "") {
          alert("계산서 발행용 사업자 업태를 입력해주세요");
          return false;
        }
        if (this.state.companyKind === "") {
          alert("계산서 발행용 사업자 업종을 입력해주세요");
          return false;
        }
        if (this.state.impName === "") {
          alert("계산서 발행관리 담당자명을 입력해주세요");
          return false;
        }
        if (this.state.impEmail === "") {
          alert("계산서 발행용 사업자 이메일을 입력해주세요");
          return false;
        }
      }

      //후불결제, 신용거래일때 정산예정일 검증정보
      if (
        this.state.od_settle_case === "신용거래" ||
        this.state.od_settle_case === "후불결제"
      ) {
        if (this.state.od_payment_date === "") {
          alert("날짜를 선택해주세요");
          return false;
        }
      }
      this._clickPayment();
    };

    // 결제하기 버튼 클릭
    _clickPayment = async () => {
      const PC = await PaymentCreate(this.state);
      if (PC.status === 200) {
        //주문번호 저장
        this.setState({ od_id: PC.data.od_id }, () => {
          if (
            this.state.od_settle_case === "신용거래" ||
            this.state.od_settle_case === "후불결제" ||
            PC.data.od_misu === 0
          ) {
            const url =
              process.env.MASTER_URL +
              `/api/v2/payment/create?type=order&id=` +
              PC.data.od_id;
            window.location.replace(url);
            return true;
          }
          //백단과 프론트단 가격 계산 하기
          if (PC.data.od_misu == this.state.pay_price) {
            const signature = makeSignature(
              PC.data.od_id,
              this.state.pay_price,
              this.state.timestamp
            );
            //시그니처 값 생성
            this.setState({
              makeSignature: signature,
            });
            //결재진행
            INIStdPay.pay("SendPayForm_id");
          } else {
            alert(
              "결제 금액의 오류가 있습니다. 새로 고침 후 재 시도 부탁드립니다."
            );
          }
        });
      }
    };

    //체크상 문제 없으면 결제 호출해서 시작
    //모바일은 주문 편의를 위해서 배송정보를 두번 받지 않음 2021-12-21적용

    _modalShow = () => {
      this.setState({ modalShow: true });
    };
    _modalClose = () => {
      this.setState({ modalShow: false });
    };

    _checkTotalPrice = async () => {
      let all_price;
      let cart_total_price;
      //포인트 사용시 전체 결제금액을 넘을 수 없음
      if (this.state.all_price < this.state.od_receipt_point) {
        alert("결제금액보다 포인트를 더 많이 사용 할수 없습니다.");
        this.setState({ od_receipt_point: 0 });
      }
      if (this.state.od_receipt_point > this.state.mb_point) {
        alert("사용가능 포인트를 초과했습니다.");
        this.setState({ od_receipt_point: 0 });
      }
      // 배송비 무료인지 계산
      this.setState({ od_send_cost: await this._checkFreeDevlieryCharge() });
      //회원 타입에 따라서 카트 총액 원단위 절삭 진행
      if (this.state.biz_type === "") {
        cart_total_price = cutBelowChange(this.state.cart_total_price);
      } else {
        cart_total_price = this.state.cart_total_price;
      }
      this.setState({
        cart_total_price: cart_total_price,
      });

      //결제금액
      // 주문금액 상세 : 장바구니 총액 - 쿠폰할인 금액
      this.setState({
        total_price: this.state.cart_total_price - this.state.discount,
      });
      this.setState({
        vat: await vat(this.state.total_price),
      });
      // + 배송비 + 릴비용 + vat
      all_price =
        this.state.total_price +
        this.state.reel_fee +
        this.state.od_send_cost +
        this.state.vat;
      this.setState({ all_price: all_price });
      //총결제금액 : 총주문금액 - 포인트 사용액
      this.setState({
        pay_price: Math.floor(
          all_price - Math.floor(this.state.od_receipt_point / 100) * 100
        ),
      });
    };
    _checkFreeDevlieryCharge = async () => {
      //배송비 무료 회원은 배송비 없도록 처리 진행
      if (this.state.mb_freeDelFee === 1) {
        return 0;
      }
      // 모든 항목이 '추가결제상품'으로 시작하는지 확인
      const allItemsAreAdditionalPayment = this.state.orderList.every((row) =>
        row.cart_it_name.startsWith("추가결제상품")
      );

      // 추가결제상품(XX) 로 모두 시작한다면 배송비는 0 아니라면 위에 계산된것으로 한다.
      if (allItemsAreAdditionalPayment === true) {
        return 0;
      }
      return this.state.od_send_cost;
    };

    // 주문자와 동일 체크박스
    _onChangeCheckBox = (e) => {
      if (e.target.checked === true) {
        this.setState({
          od_b_name: this.state.od_name,
          od_b_tel: this.state.od_tel,
        });
      } else {
        this.setState({
          od_b_name: "",
          od_b_tel: "",
        });
      }
    };
    // 소수점 코드
    _formatUnitPrice = (price) => {
      const decimalPlaces = price.toString().split(".")[1]?.length || 0;
      switch (decimalPlaces) {
        case 1:
          return numeral(price).format("0,0.0");
        case 2:
          return numeral(price).format("0,0.00");
        case 3:
          return numeral(price).format("0,0.000");
        case 4:
          return numeral(price).format("0,0.0000");
        case 5:
          return numeral(price).format("0,0.00000");
        case 6:
          return numeral(price).format("0,0.000000");
        default:
          return numeral(price).format("0,0");
      }
    };

    render() {
      return (
        <BaseLayout>
          <Box className="order_container">
            <Box className="cart_order_banner" clear="both">
              {" "}
              <h3>
                주문/결제<span>주문/결제 정보를 정확히 입력해 주세요.</span>
              </h3>
              <Box className="cart_order_indicate">
                <Box className="post">
                  <Box className="cart_order_bx">
                    <img src="../images/icon/cart_main.png" />
                    <p>장바구니</p>
                  </Box>
                </Box>
                <Box className="active">
                  <Box className="cart_order_bx">
                    <img src="../images/icon/cart_order.png" />
                    <p>주문/결제</p>
                  </Box>
                </Box>
                <Box>
                  <Box className="cart_order_bx">
                    <img src="../images/icon/cart_done.png" />
                    <p>주문완료</p>
                  </Box>
                </Box>
              </Box>
            </Box>

            {this.state.is_login == 0 ? (
              <Alert
                status="error"
                mt={10}
                fontSize={12}
                className="cart_order_content-join-alert"
              >
                <AlertIcon />
                로그인후 구매하시면 회원전용 혜택과 추가할인 쿠폰등을 받으실 수
                있습니다.
                <Link
                  href="/auth/register"
                  color="red"
                  variant="link"
                  fontSize={13}
                  marginLeft={5}
                >
                  회원가입하기
                </Link>
              </Alert>
            ) : (
              ""
            )}

            <div className="cart_order_view_content" mt="2">
              <h4 className="cart_order_title">주문내역</h4>
              <table className="cart_order_item_table">
                <colgroup>
                  <col width="5%" />
                  <col width="35%" />
                  <col width="15%" />
                  <col width="15%" />
                  <col width="10%" />
                  <col width="10%" />
                  <col width="10%" />
                </colgroup>
                <thead>
                  <tr>
                    <th>NO</th>
                    <th>상품명/브랜드</th>
                    <th>단가</th>
                    <th>수량</th>
                    <th>주문금액</th>
                    <th>화폐단위</th>
                    <th>비고</th>
                  </tr>
                </thead>
                <tbody>
                  {this.state.orderList
                    ? this.state.orderList.map((e, i) => (
                        <tr>
                          <td>{i + 1}</td>
                          <td className="order-info ">
                            <Image
                              className="order-log-img "
                              mr="10px"
                              src={
                                e.cart_it_maker === "dfrobot"
                                  ? "/images/brand/logo-01.png"
                                  : e.cart_it_maker === "future"
                                  ? "/images/brand/logo-03.png"
                                  : e.cart_it_maker === "pandaparts"
                                  ? "/images/brand/logo_partner.png"
                                  : e.cart_it_maker === "digikey"
                                  ? "/images/brand/dk_real_logo.png"
                                  : e.cart_it_maker === "seeed"
                                  ? "/images/brand/logo-06.png"
                                  : e.cart_it_maker === "onechip"
                                  ? "/images/brand/logo-07.png"
                                  : e.cart_it_maker === "arrow"
                                  ? "/images/brand/logo-08.png"
                                  : e.cart_it_maker === "partner"
                                  ? "/images/brand/logo-09.png"
                                  : e.cart_it_maker === "mouser"
                                  ? "/images/brand/logo-10.png"
                                  : e.cart_it_maker === "verical"
                                  ? "/images/brand/logo-11.png"
                                  : e.cart_it_maker === "-"
                                  ? "/images/brand/logo_partner.png"
                                  : "/images/no_img.png"
                              }
                            />
                            [{e.it_brand}]{e.it_name}
                          </td>
                          <td>{this._formatUnitPrice(e.ct_unit_price)} 원</td>
                          <td>{numeral(e.ct_qty).format("0,0")}</td>
                          <td>{numeral(e.ct_price).format("0,0")}</td>
                          <td>{e.ct_currency}</td>
                          {/* 백오더 & 판다파츠 & 장바구니에서 넣을 경우 */}
                          {e.it_soldout === 1 &&
                          e.it_maker === "pandaparts" &&
                          e.estimate_no === 0 ? (
                            <td className="cart-order-log-note">
                              <Text>Back-Order</Text>
                            </td>
                          ) : (
                            <td>{""}</td>
                          )}
                        </tr>
                      ))
                    : ""}
                </tbody>
              </table>
              <Box className="cart_order_body_mobile">
                <ul>
                  {this.state.orderList.length > 0 ? (
                    this.state.orderList.map((row, i) => (
                      <li
                        key={i}
                        className={
                          row.it_soldout === 1 &&
                          row.it_maker === "pandaparts" &&
                          row.estimate_no === 0
                            ? "cart_main_table_back_order cart_order_table_item"
                            : "cart_order_table_item"
                        }
                      >
                        <Box className="cart_order_img">
                          <Image
                            src={
                              row.cart_it_maker === "dfrobot"
                                ? "/images/brand/logo-01.png"
                                : row.cart_it_maker === "future"
                                ? "/images/brand/logo-03.png"
                                : row.cart_it_maker === "pandaparts"
                                ? "/images/brand/logo_partner.png"
                                : row.cart_it_maker === "digikey"
                                ? "/images/brand/dk_real_logo.png"
                                : row.cart_it_maker === "seeed"
                                ? "/images/brand/logo-06.png"
                                : row.cart_it_maker === "onechip"
                                ? "/images/brand/logo-07.png"
                                : row.cart_it_maker === "arrow"
                                ? "/images/brand/logo-08.png"
                                : row.cart_it_maker === "partner"
                                ? "/images/brand/logo-09.png"
                                : row.cart_it_maker === "mouser"
                                ? "/images/brand/logo-10.png"
                                : row.cart_it_maker === "verical"
                                ? "/images/brand/logo-11.png"
                                : row.cart_it_maker === "-"
                                ? "/images/brand/logo_partner.png"
                                : "/images/no_img.png"
                            }
                          />
                        </Box>
                        <Box className="cart_order_names">
                          <span className="cart_order_brand">
                            [{row.it_brand ? row.it_brand : row.it_model}]
                          </span>
                          <p className="cart_order_name">{row.it_name}</p>

                          {/* 백오더 & 판다파츠 & 장바구에서 넣을 경우(견적X)일 경우 */}
                        </Box>

                        <Box className="cart_order_unit">
                          <span>단가 :</span>
                          <p>{this._formatUnitPrice(row.ct_unit_price)}원</p>
                        </Box>

                        <Box className="cart_order_unit">
                          <span>수량 :</span>
                          <p>{numeral(row.ct_qty).format("0,0")}</p>
                        </Box>

                        <Box className="cart_order_total">
                          <span>총 금액 :</span>
                          <p> {row.ct_price.toLocaleString()}원</p>
                        </Box>
                        <Box className="cart_order_currency">
                          <span>화폐단위 :</span>
                          <p> {row.ct_currency}</p>
                        </Box>

                        {row.it_soldout === 1 &&
                        row.it_maker === "pandaparts" &&
                        row.estimate_no === 0 ? (
                          <Box className="cart_order_back_order">
                            Back-Order
                          </Box>
                        ) : (
                          ""
                        )}
                      </li>
                    ))
                  ) : (
                    <ul>
                      <Box className="cart_main_no_items" colSpan="6">
                        장바구니에 담긴 상품이 없습니다.
                      </Box>
                    </ul>
                  )}
                </ul>
              </Box>

              <Box className="cart_order_info_content">
                <Box className="cart_order_buyer_info">
                  <h4 className="cart_order_title small">회원정보</h4>
                  <table>
                    <tbody>
                      <tr>
                        <th>
                          <span>*</span>
                          <p>이름</p>
                        </th>
                        <td>
                          {" "}
                          <Input
                            name="od_name"
                            borderColor="#ccc"
                            value={this.state.od_name}
                            onChange={this._handleChange}
                          />
                        </td>
                      </tr>
                      <tr className="cart_order_buyer_email">
                        <th>
                          {" "}
                          <span>*</span>
                          <p>이메일</p>
                        </th>
                        <td>
                          {" "}
                          <Input
                            name="od_email"
                            borderColor="#ccc"
                            value={this.state.od_email}
                            onChange={this._changeEmail}
                          />
                        </td>
                      </tr>
                      <tr>
                        <th>
                          {" "}
                          <span>*</span>
                          <p>연락처</p>
                        </th>
                        <td>
                          {" "}
                          <Input
                            name="od_tel"
                            value={this.state.od_tel}
                            onChange={this._handleChange}
                            marginLeft="7px"
                            margin="10px 0px"
                          />
                        </td>
                      </tr>
                    </tbody>
                  </table>{" "}
                </Box>
                <Box className="cart_order_address_info">
                  <Box>
                    <h4 className="cart_order_title small" mb="0">
                      배송지 정보
                    </h4>
                    <Box className="cart_order_same_chk">
                      <Checkbox
                        onChange={this._onChangeCheckBox}
                        defaultChecked
                      >
                        회원정보와 동일
                      </Checkbox>
                    </Box>
                  </Box>

                  <table>
                    <tbody>
                      <tr>
                        <th>
                          <span>*</span>
                          <p>받는 분</p>
                        </th>
                        <td>
                          {" "}
                          <Input
                            name="od_b_name"
                            placeholder=""
                            value={this.state.od_b_name}
                            onChange={this._handleChange}
                          />
                        </td>
                      </tr>
                      <tr className="cart_order_address_detail">
                        <th>
                          <span>*</span>
                          <p>주소</p>
                        </th>
                        <td>
                          {" "}
                          <Box
                            display="flex"
                            justifyContent="space-between"
                            marginBottom="3"
                          >
                            <Input
                              name="cart_order_address_detail1"
                              fontSize={13}
                              color="#333"
                              borderColor="#ccc"
                              width="77%"
                              value={this.state.od_b_addr1}
                              readOnly
                            ></Input>
                            <Button
                              className="cart_order_find_address"
                              fontSize={14}
                              fontWeight="500"
                              width="20%"
                              variant="outline"
                              color="#EE3842"
                              borderColor="#EE3842"
                              onClick={() => this._modalShow()}
                            >
                              주소찾기
                            </Button>
                          </Box>
                          <Modal isOpen={this.state.modalShow}>
                            <ModalOverlay />
                            <ModalContent>
                              <ModalHeader>주소찾기 </ModalHeader>

                              <ModalBody>
                                <DaumPostcode
                                  onComplete={this._handleComplete}
                                />
                              </ModalBody>

                              <ModalFooter
                                width="260px!important"
                                textAlign="center"
                              >
                                <Button
                                  colorScheme="blue"
                                  width="100px"
                                  onClick={this._modalClose}
                                  fontSize="16px"
                                >
                                  닫기
                                </Button>
                              </ModalFooter>
                            </ModalContent>
                          </Modal>
                          <Input
                            name="od_b_addr2"
                            fontSize={13}
                            placeholder="상세주소 (50자 이내)"
                            color="#333"
                            borderColor="#ccc"
                            value={this.state.od_b_addr2}
                            onChange={this._handleChange}
                          ></Input>
                        </td>
                      </tr>
                      <tr>
                        <th>
                          <span>*</span>
                          <p>연락처</p>
                        </th>
                        <td>
                          <Input
                            name="od_b_tel"
                            placeholder=""
                            value={this.state.od_b_tel}
                            onChange={this._handleChange}
                          />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </Box>
              </Box>

              <Box className="cart_order_info_request">
                <table>
                  <tbody>
                    <tr className="cart_order_info_number">
                      <th>
                        구매주문번호<span>(발주서번호)</span>
                      </th>
                      <td>
                        <Input
                          placeholder=""
                          name="od_purchase_order_no"
                          onChange={this._handleChange}
                          value={this.state.od_purchase_order_no}
                        />
                        <p bg="" h="" color="" mt="2">
                          사내에 별도로 관리하는 번호가 있을 경우 입력하세요
                          (검색지원)
                        </p>
                      </td>
                    </tr>

                    <tr>
                      <th>기타 요청사항</th>
                      <td>
                        <Textarea
                          placeholder=""
                          name="od_memo"
                          onChange={this._handleChange}
                          value={this.state.od_memo}
                        />
                      </td>
                    </tr>

                    <tr>
                      <th>
                        배송 요청사항 <span>(30자 이내)</span>
                      </th>
                      <td>
                        <Input
                          placeholder=""
                          name="od_delivery_memo"
                          onChange={this._handleChange}
                          value={this.state.od_delivery_memo}
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </Box>

              <Box className="cart_order_pay_content">
                <h4 className="cart_order_title"> 결제정보</h4>
                <table className="cart_order_pay_table">
                  <tbody>
                    <tr>
                      <th>주문합계</th>
                      <td>
                        <strong>
                          {numeral(this.state.cart_total_price).format("0,0")}
                        </strong>
                        <span>원</span>
                      </td>
                    </tr>
                    <tr>
                      <th>할인쿠폰</th>
                      <td>
                        <strong>
                          {numeral(this.state.discount).format("0,0")}
                        </strong>
                        <span>원</span>
                      </td>
                    </tr>
                    <tr>
                      <th>총 주문금액</th>
                      <td>
                        <strong>
                          {numeral(this.state.total_price).format("0,0")}
                        </strong>
                        <span>원</span>
                      </td>
                    </tr>
                    <tr>
                      <th>부가세</th>
                      <td>
                        <strong>{numeral(this.state.vat).format("0,0")}</strong>
                        <span>원</span>
                      </td>
                    </tr>
                    {this.state.reel_fee > 0 && (
                      <tr>
                        <th>
                          Reel 비용 <br />
                          (부가세포함)
                        </th>
                        <td>
                          <strong>
                            {numeral(this.state.reel_fee).format("0,0")}
                          </strong>
                          <span>원</span>
                        </td>
                      </tr>
                    )}
                    {this.state.od_send_cost > 0 && (
                      <tr>
                        <th>배송비(부가세포함)</th>
                        <td>
                          <strong>
                            {numeral(this.state.od_send_cost).format("0,0")}
                          </strong>
                          <span>원</span>
                        </td>
                      </tr>
                    )}

                    {this.state.mb_credit === 0 && (
                      <tr>
                        <th>포인트</th>
                        <td className="cart_order_point">
                          <Input
                            placeholder=""
                            name="od_receipt_point"
                            onChange={this._handleChange}
                            onBlur={this._handleBlur}
                            onKeyUp={this._handleWord.bind(this)}
                            value={this.state.od_receipt_point}
                            w={"150px"}
                            isDisabled={this.state.mb_point > 0 ? false : true}
                          />

                          <Box fontSize="12px" marginTop="3px">
                            보유포인트 :{" "}
                            {numeral(this.state.mb_point).format(0, 0)}
                            <span
                              style={{ display: "block", fontSize: "11px" }}
                            >
                              포인트는 100원 단위로 사용 가능합니다.
                            </span>
                          </Box>
                        </td>
                      </tr>
                    )}
                    <tr>
                      <th>최종 결제금액</th>
                      <td>
                        <strong>
                          {numeral(this.state.pay_price).format("0,0")}
                        </strong>
                        <span>원</span>
                      </td>
                    </tr>
                    <tr>
                      <th>결제방법</th>
                      <td className="cart_order_payment_method">
                        <RadioGroup
                          defaultValue="신용카드"
                          onChange={this._changePaymethod.bind(this)}
                          name="payment_type"
                        >
                          <SimpleGrid minChildWidth="150px" spacing="20px">
                            {(this.state.mb_level >= 10 ||
                              this.state.mb_credit === 1) && (
                              <Box>
                                <Radio
                                  colorScheme="blue"
                                  value="신용거래"
                                  borderColor="gray.300"
                                >
                                  신용거래
                                </Radio>
                              </Box>
                            )}
                            <Box>
                              <Radio
                                colorScheme="blue"
                                value="신용카드"
                                borderColor="gray.300"
                              >
                                카드
                              </Radio>
                            </Box>
                            <Box>
                              <Radio
                                colorScheme="blue"
                                value="비인증"
                                borderColor="gray.300"
                              >
                                법인카드(비인증결제)
                              </Radio>
                            </Box>
                            <Box>
                              <Radio
                                colorScheme="blue"
                                value="가상계좌"
                                borderColor="gray.300"
                              >
                                무통장입금
                              </Radio>
                            </Box>
                            <Box>
                              <Radio
                                colorScheme="blue"
                                value="선발행"
                                borderColor="gray.300"
                              >
                                세금계산서 선발행
                              </Radio>
                            </Box>
                            <Box>
                              <Radio
                                colorScheme="blue"
                                value="에스크로"
                                borderColor="gray.300"
                              >
                                에스크로(무통장)
                              </Radio>
                            </Box>
                            <Box>
                              <Radio
                                colorScheme="blue"
                                value="후불결제"
                                borderColor="gray.300"
                              >
                                후불결제
                              </Radio>
                            </Box>
                            {/* <Box>
                      <Radio
                        colorScheme="blue"
                        value="네이버페이"
                        borderColor="gray.300"
                      >
                        네이버페이
                      </Radio>
                    </Box> */}
                            <Box>
                              <Radio
                                colorScheme="blue"
                                value="카카오페이"
                                borderColor="gray.300"
                              >
                                카카오페이
                              </Radio>
                            </Box>
                            <Box>
                              <Radio
                                colorScheme="blue"
                                value="PAYCO"
                                borderColor="gray.300"
                              >
                                페이코
                              </Radio>
                            </Box>
                          </SimpleGrid>
                        </RadioGroup>
                        <Box
                          bg=""
                          h=""
                          lineHeight="2"
                          letterSpacing={-0.5}
                          fontSize={12}
                          color="#ee3842"
                          marginRight={5}
                          mt="2"
                        >
                          신용거래 / 무통장입금 / 에스크로 / 후불결제등 입금
                          결제시에만 세금계산서 또는 현금영수증이 발행을 합니다.
                        </Box>

                        <Table
                          className="receipt_info_table cart_order_receipt_table"
                          marginTop={10}
                        >
                          {(this.state.od_settle_case === "신용거래" ||
                            this.state.od_settle_case === "후불결제") && (
                            <Tr>
                              <Th>{this.state.od_payment_text}</Th>
                              <Td>
                                <DatePicker
                                  dateFormat="yyyy-MM-dd"
                                  width="100%"
                                  className="order_view_cal"
                                  minDate={subDays(new Date(), 0)}
                                  selected={this.state.od_payment_date}
                                  onChange={(date) =>
                                    this._setPaymentDate(date)
                                  }
                                />
                              </Td>
                            </Tr>
                          )}
                          {/* 매출증빙 시작 */}
                          {/* 신용 거래 , 무통장입금, 세금계산서 선발행, 에스크로, 후불결제 세금계산서 및 현금영수증 발행 */}
                          {/* 신용거래의 경우 세금계산서 선발행만 가능하지만, 미관을 위해 발금안함과 현금영수증은 막음 */}
                          {this.state.od_settle_case == "신용거래" && (
                            <Tr>
                              <Th>매출증빙</Th>
                              <Td colSpan="3">
                                <RadioGroup
                                  onChange={this._changeProof.bind(this)}
                                  name="proof_type"
                                  as={Flex}
                                  defaultValue="세금계산서"
                                >
                                  <Stack direction="row">
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value=""
                                      borderColor="gray.300"
                                      isDisabled
                                    >
                                      발급안함
                                    </Radio>
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value="세금계산서"
                                      borderColor="gray.300"
                                      isChecked={
                                        this.state.proof_type === "세금계산서"
                                      }
                                    >
                                      세금계산서
                                    </Radio>
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value="현금영수증"
                                      borderColor="gray.300"
                                      isDisabled
                                    >
                                      현금영수증
                                    </Radio>
                                  </Stack>
                                </RadioGroup>
                              </Td>
                            </Tr>
                          )}

                          {/* 선발행 매출증빙 */}
                          {/* 선발행, 에스크로, 가상계좌, 후불결제의 경우 radio 버튼의 중복으로 인해 */}
                          {/* 이용자들에게 착오가 있을 수 있으므로  html을 분리하게 됨 */}
                          {this.state.od_settle_case == "선발행" && (
                            <Tr>
                              <Th>매출증빙</Th>
                              <Td colSpan="3">
                                <RadioGroup
                                  onChange={this._changeProof.bind(this)}
                                  name="proof_type"
                                  as={Flex}
                                  defaultValue="세금계산서"
                                >
                                  <Stack direction="row">
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value=""
                                      borderColor="gray.300"
                                    >
                                      발급안함
                                    </Radio>
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value="세금계산서"
                                      borderColor="gray.300"
                                      isChecked={
                                        this.state.proof_type === "세금계산서"
                                      }
                                    >
                                      세금계산서
                                    </Radio>
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value="현금영수증"
                                      borderColor="gray.300"
                                    >
                                      현금영수증
                                    </Radio>
                                  </Stack>
                                </RadioGroup>
                              </Td>
                            </Tr>
                          )}
                          {/* 가상계좌 매출증빙  */}
                          {this.state.od_settle_case == "가상계좌" && (
                            <Tr>
                              <Th>매출증빙</Th>
                              <Td colSpan="3">
                                <RadioGroup
                                  onChange={this._changeProof.bind(this)}
                                  name="proof_type"
                                  as={Flex}
                                  defaultValue="세금계산서"
                                >
                                  <Stack direction="row">
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value=""
                                      checked=""
                                      borderColor="gray.300"
                                      isChecked={
                                        this.state.proof_type === ""
                                          ? true
                                          : false
                                      }
                                    >
                                      발급안함
                                    </Radio>
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value="세금계산서"
                                      borderColor="gray.300"
                                      isChecked={
                                        this.state.proof_type === "세금계산서"
                                          ? true
                                          : false
                                      }
                                    >
                                      세금계산서
                                    </Radio>
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value="현금영수증"
                                      borderColor="gray.300"
                                      isChecked={
                                        this.state.proof_type === "현금영수증"
                                          ? true
                                          : false
                                      }
                                    >
                                      현금영수증
                                    </Radio>
                                  </Stack>
                                </RadioGroup>
                              </Td>
                            </Tr>
                          )}
                          {/* 에스크로 매출증빙  */}
                          {this.state.od_settle_case == "에스크로" && (
                            <Tr>
                              <Th>매출증빙</Th>
                              <Td colSpan="3">
                                <RadioGroup
                                  onChange={this._changeProof.bind(this)}
                                  name="proof_type"
                                  as={Flex}
                                  defaultValue="세금계산서"
                                >
                                  <Stack direction="row">
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value=""
                                      checked=""
                                      borderColor="gray.300"
                                      isChecked={
                                        this.state.proof_type === ""
                                          ? true
                                          : false
                                      }
                                    >
                                      발급안함
                                    </Radio>
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value="세금계산서"
                                      borderColor="gray.300"
                                      isChecked={
                                        this.state.proof_type === "세금계산서"
                                          ? true
                                          : false
                                      }
                                    >
                                      세금계산서
                                    </Radio>
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value="현금영수증"
                                      borderColor="gray.300"
                                      isChecked={
                                        this.state.proof_type === "현금영수증"
                                          ? true
                                          : false
                                      }
                                    >
                                      현금영수증
                                    </Radio>
                                  </Stack>
                                </RadioGroup>
                              </Td>
                            </Tr>
                          )}
                          {/* 후불결제 매출증빙 */}
                          {this.state.od_settle_case == "후불결제" && (
                            <Tr>
                              <Th>매출증빙</Th>
                              <Td colSpan="3">
                                <RadioGroup
                                  onChange={this._changeProof.bind(this)}
                                  name="proof_type"
                                  as={Flex}
                                  defaultValue="세금계산서"
                                >
                                  <Stack direction="row">
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value=""
                                      checked=""
                                      borderColor="gray.300"
                                      isChecked={
                                        this.state.proof_type === ""
                                          ? true
                                          : false
                                      }
                                    >
                                      발급안함
                                    </Radio>
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value="세금계산서"
                                      borderColor="gray.300"
                                      isChecked={
                                        this.state.proof_type === "세금계산서"
                                          ? true
                                          : false
                                      }
                                    >
                                      세금계산서
                                    </Radio>
                                    <Radio
                                      colorScheme="red"
                                      name="receipt_check"
                                      className="mr5 receipt_check_default valid"
                                      value="현금영수증"
                                      borderColor="gray.300"
                                      isChecked={
                                        this.state.proof_type === "현금영수증"
                                          ? true
                                          : false
                                      }
                                    >
                                      현금영수증
                                    </Radio>
                                  </Stack>
                                </RadioGroup>
                              </Td>
                            </Tr>
                          )}

                          {this.state.proof_type == "세금계산서" && (
                            <>
                              <Tr>
                                <Th>
                                  회사명(회사이름) <br /> / 기관명
                                </Th>
                                <Td>
                                  <Input
                                    type="text"
                                    className="order_input company_name"
                                    name="companyName"
                                    value={this.state.companyName}
                                    onChange={this._handleChange}
                                  />
                                </Td>
                              </Tr>
                              <Tr>
                                <Th>사업자등록번호</Th>
                                <Td>
                                  <Input
                                    type="text"
                                    className="order_input company_num"
                                    name="companyNo"
                                    value={this.state.companyNo}
                                    onChange={this._handleChange}
                                  />
                                </Td>
                              </Tr>
                              <Tr>
                                <Th>대표자명</Th>
                                <Td>
                                  <Input
                                    type="text"
                                    className="order_input company_ceo"
                                    name="companyCeo"
                                    value={this.state.companyCeo}
                                    onChange={this._handleChange}
                                  />
                                </Td>
                              </Tr>
                              <Tr>
                                <Th>업태</Th>
                                <Td>
                                  <Input
                                    type="text"
                                    className="order_input company_type w300"
                                    name="companyType"
                                    value={this.state.companyType}
                                    onChange={this._handleChange}
                                  />
                                </Td>
                              </Tr>
                              <Tr>
                                <Th>업종</Th>
                                <Td>
                                  <Input
                                    type="text"
                                    className="order_input copany_kind w300"
                                    name="companyKind"
                                    value={this.state.companyKind}
                                    onChange={this._handleChange}
                                  />
                                </Td>
                              </Tr>
                              <Tr>
                                <Th>담당자명</Th>
                                <Td>
                                  <Input
                                    type="text"
                                    className="order_input imp_name w300"
                                    name="impName"
                                    value={this.state.impName}
                                    onChange={this._handleChange}
                                  />
                                </Td>
                              </Tr>
                              <Tr>
                                <Th>이메일</Th>
                                <Td>
                                  <Input
                                    type="text"
                                    className="order_input imp_email"
                                    name="impEmail"
                                    value={this.state.impEmail}
                                    onChange={this._handleChange}
                                  />
                                </Td>
                              </Tr>
                            </>
                          )}
                        </Table>
                        {/* 매출증빙 끝 */}
                        {this.state.proof_type == "현금영수증" && (
                          <Box>
                            <Image src="/cash_bill_example.png" w="400px" />
                          </Box>
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
                <Box className="cart_oder_receipt_table_mobile">
                  <Table
                    className="receipt_info_table cart_order_receipt_table"
                    marginTop={10}
                  >
                    {(this.state.od_settle_case === "신용거래" ||
                      this.state.od_settle_case === "후불결제") && (
                      <Tr>
                        <Th>{this.state.od_payment_text}</Th>
                        <Td>
                          <DatePicker
                            dateFormat="yyyy-MM-dd"
                            width="100%"
                            className="order_view_cal"
                            minDate={subDays(new Date(), 0)}
                            selected={this.state.od_payment_date}
                            onChange={(date) => this._setPaymentDate(date)}
                          />
                        </Td>
                      </Tr>
                    )}
                    {/* 매출증빙 시작 */}
                    {/* 신용 거래 , 무통장입금, 세금계산서 선발행, 에스크로, 후불결제 세금계산서 및 현금영수증 발행 */}
                    {/* 신용거래의 경우 세금계산서 선발행만 가능하지만, 미관을 위해 발금안함과 현금영수증은 막음 */}
                    {this.state.od_settle_case == "신용거래" && (
                      <Tr>
                        <Th>매출증빙</Th>
                        <Td colSpan="3">
                          <RadioGroup
                            onChange={this._changeProof.bind(this)}
                            name="proof_type"
                            as={Flex}
                            defaultValue="세금계산서"
                          >
                            <Stack direction="row">
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value=""
                                borderColor="gray.300"
                                isDisabled
                              >
                                발급안함
                              </Radio>
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value="세금계산서"
                                borderColor="gray.300"
                                isChecked={
                                  this.state.proof_type === "세금계산서"
                                }
                              >
                                세금계산서
                              </Radio>
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value="현금영수증"
                                borderColor="gray.300"
                                isDisabled
                              >
                                현금영수증
                              </Radio>
                            </Stack>
                          </RadioGroup>
                        </Td>
                      </Tr>
                    )}

                    {/* 선발행 매출증빙 */}
                    {/* 선발행, 에스크로, 가상계좌, 후불결제의 경우 radio 버튼의 중복으로 인해 */}
                    {/* 이용자들에게 착오가 있을 수 있으므로  html을 분리하게 됨 */}
                    {this.state.od_settle_case == "선발행" && (
                      <Tr>
                        <Th>매출증빙</Th>
                        <Td colSpan="3">
                          <RadioGroup
                            onChange={this._changeProof.bind(this)}
                            name="proof_type"
                            as={Flex}
                            defaultValue="세금계산서"
                          >
                            <Stack direction="row">
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value=""
                                borderColor="gray.300"
                              >
                                발급안함
                              </Radio>
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value="세금계산서"
                                borderColor="gray.300"
                                isChecked={
                                  this.state.proof_type === "세금계산서"
                                }
                              >
                                세금계산서
                              </Radio>
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value="현금영수증"
                                borderColor="gray.300"
                              >
                                현금영수증
                              </Radio>
                            </Stack>
                          </RadioGroup>
                        </Td>
                      </Tr>
                    )}
                    {/* 가상계좌 매출증빙  */}
                    {this.state.od_settle_case == "가상계좌" && (
                      <Tr>
                        <Th>매출증빙</Th>
                        <Td colSpan="3">
                          <RadioGroup
                            onChange={this._changeProof.bind(this)}
                            name="proof_type"
                            as={Flex}
                            defaultValue="세금계산서"
                          >
                            <Stack direction="row">
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value=""
                                checked=""
                                borderColor="gray.300"
                                isChecked={
                                  this.state.proof_type === "" ? true : false
                                }
                              >
                                발급안함
                              </Radio>
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value="세금계산서"
                                borderColor="gray.300"
                                isChecked={
                                  this.state.proof_type === "세금계산서"
                                    ? true
                                    : false
                                }
                              >
                                세금계산서
                              </Radio>
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value="현금영수증"
                                borderColor="gray.300"
                                isChecked={
                                  this.state.proof_type === "현금영수증"
                                    ? true
                                    : false
                                }
                              >
                                현금영수증
                              </Radio>
                            </Stack>
                          </RadioGroup>
                        </Td>
                      </Tr>
                    )}
                    {/* 에스크로 매출증빙  */}
                    {this.state.od_settle_case == "에스크로" && (
                      <Tr>
                        <Th>매출증빙</Th>
                        <Td colSpan="3">
                          <RadioGroup
                            onChange={this._changeProof.bind(this)}
                            name="proof_type"
                            as={Flex}
                            defaultValue="세금계산서"
                          >
                            <Stack direction="row">
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value=""
                                checked=""
                                borderColor="gray.300"
                                isChecked={
                                  this.state.proof_type === "" ? true : false
                                }
                              >
                                발급안함
                              </Radio>
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value="세금계산서"
                                borderColor="gray.300"
                                isChecked={
                                  this.state.proof_type === "세금계산서"
                                    ? true
                                    : false
                                }
                              >
                                세금계산서
                              </Radio>
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value="현금영수증"
                                borderColor="gray.300"
                                isChecked={
                                  this.state.proof_type === "현금영수증"
                                    ? true
                                    : false
                                }
                              >
                                현금영수증
                              </Radio>
                            </Stack>
                          </RadioGroup>
                        </Td>
                      </Tr>
                    )}
                    {/* 후불결제 매출증빙 */}
                    {this.state.od_settle_case == "후불결제" && (
                      <Tr>
                        <Th>매출증빙</Th>
                        <Td colSpan="3">
                          <RadioGroup
                            onChange={this._changeProof.bind(this)}
                            name="proof_type"
                            as={Flex}
                            defaultValue="세금계산서"
                          >
                            <Stack direction="row">
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value=""
                                checked=""
                                borderColor="gray.300"
                                isChecked={
                                  this.state.proof_type === "" ? true : false
                                }
                              >
                                발급안함
                              </Radio>
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value="세금계산서"
                                borderColor="gray.300"
                                isChecked={
                                  this.state.proof_type === "세금계산서"
                                    ? true
                                    : false
                                }
                              >
                                세금계산서
                              </Radio>
                              <Radio
                                colorScheme="red"
                                name="receipt_check"
                                className="mr5 receipt_check_default valid"
                                value="현금영수증"
                                borderColor="gray.300"
                                isChecked={
                                  this.state.proof_type === "현금영수증"
                                    ? true
                                    : false
                                }
                              >
                                현금영수증
                              </Radio>
                            </Stack>
                          </RadioGroup>
                        </Td>
                      </Tr>
                    )}

                    {this.state.proof_type == "세금계산서" && (
                      <>
                        <Tr>
                          <Th>
                            회사명(회사이름) <br /> / 기관명
                          </Th>
                          <Td>
                            <Input
                              type="text"
                              className="order_input company_name"
                              name="companyName"
                              value={this.state.companyName}
                              onChange={this._handleChange}
                            />
                          </Td>
                        </Tr>
                        <Tr>
                          <Th>사업자등록번호</Th>
                          <Td>
                            <Input
                              type="text"
                              className="order_input company_num"
                              name="companyNo"
                              value={this.state.companyNo}
                              onChange={this._handleChange}
                            />
                          </Td>
                        </Tr>
                        <Tr>
                          <Th>대표자명</Th>
                          <Td>
                            <Input
                              type="text"
                              className="order_input company_ceo"
                              name="companyCeo"
                              value={this.state.companyCeo}
                              onChange={this._handleChange}
                            />
                          </Td>
                        </Tr>
                        <Tr>
                          <Th>업태</Th>
                          <Td>
                            <Input
                              type="text"
                              className="order_input company_type w300"
                              name="companyType"
                              value={this.state.companyType}
                              onChange={this._handleChange}
                            />
                          </Td>
                        </Tr>
                        <Tr>
                          <Th>업종</Th>
                          <Td>
                            <Input
                              type="text"
                              className="order_input copany_kind w300"
                              name="companyKind"
                              value={this.state.companyKind}
                              onChange={this._handleChange}
                            />
                          </Td>
                        </Tr>
                        <Tr>
                          <Th>담당자명</Th>
                          <Td>
                            <Input
                              type="text"
                              className="order_input imp_name w300"
                              name="impName"
                              value={this.state.impName}
                              onChange={this._handleChange}
                            />
                          </Td>
                        </Tr>
                        <Tr>
                          <Th>이메일</Th>
                          <Td>
                            <Input
                              type="text"
                              className="order_input imp_email"
                              name="impEmail"
                              value={this.state.impEmail}
                              onChange={this._handleChange}
                            />
                          </Td>
                        </Tr>
                      </>
                    )}
                  </Table>
                </Box>
              </Box>
            </div>

            <Center lassName="order-notice">
              <Stack
                direction="column"
                spacing={2}
                align="center"
                mt="10"
                mb="10"
                className="order-notice_ex"
              >
                <Text>
                  위 주문 내용을 확인 하였으며,{" "}
                  <Link href="/">이용(구매)약관</Link> 및 본인은 결제에
                  동의합니다.{" "}
                </Text>
                <Button
                  colorScheme="red"
                  size="lg"
                  width="200px"
                  padding="8"
                  marginTop={5}
                  fontSize="16"
                  borderRadius={3}
                  onClick={this._payReady}
                  className="cart_order_payment_btn"
                >
                  결제하기
                </Button>
              </Stack>
            </Center>
          </Box>
          <form id="SendPayForm_id" name="" method="POST">
            <input
              type="hidden"
              name="goodname"
              value={this.state.od_id + " 주문 결제"}
            />
            <input type="hidden" name="buyername" value={this.state.od_name} />
            <input type="hidden" name="buyertel" value={this.state.od_tel} />
            <input
              type="hidden"
              name="buyeremail"
              value={this.state.od_email}
            />
            <input type="hidden" name="price" value={this.state.pay_price} />
            <input type="hidden" name="mid" value={this.state.ini.mid} />
            <input
              type="hidden"
              name="gopaymethod"
              value={checkPayType(this.state.od_settle_case)}
            />
            <input type="hidden" name="mKey" value={this.state.ini.mkey} />
            <input
              type="hidden"
              name="signature"
              value={this.state.makeSignature}
            />
            <input type="hidden" name="oid" value={this.state.od_id} />
            <input
              type="hidden"
              name="timestamp"
              value={this.state.timestamp}
            />
            <input type="hidden" name="version" value="1.0" />
            <input type="hidden" name="currency" value="WON" />
            <input type="hidden" name="acceptmethod" value="below1000" />
            <input
              type="hidden"
              name="returnUrl"
              value={PANDA_URL + "/api/order/request"}
            />
            <input
              type="hidden"
              name="closeUrl"
              value={PANDA_URL + "/order/close"}
            />
          </form>
          <script
            language="javascript"
            type="text/javascript"
            src="https://stdpay.inicis.com/stdjs/INIStdPay.js"
            charset="UTF-8"
          ></script>
        </BaseLayout>
      );
    }
  }
);
