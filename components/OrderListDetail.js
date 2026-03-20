import React, { useState, useEffect } from "react";
import { Box, Link, Text } from "@chakra-ui/react";

export default function OrderListDetail({ order }) {
  const [showCartList, setShowCartList] = useState(true);

  function showTrack(cart) {
    const ctStatus = ["배송", "부분배송", "부분재고", "송출대기", "완료"];
    return (
      <>
        {(!Array.isArray(cart) && cart.release) ||
        (!Array.isArray(cart) && cart.entered) ? (
          <a
            href={
              ctStatus.includes(cart.ct_status) && cart.release[0]
                ? `https://www.ilogen.com/web/personal/trace/${Number(
                    cart.release[0].cr_invoice
                  )}`
                : cart.entered !== ""
                ? cart.entered.sp_type === "DHL" && cart.entered.sp_id
                  ? `https://www.dhl.com/en/express/tracking.shtml?AWB=${Number(
                      cart.entered.sp_id
                    )}&brand=DHL`
                  : cart.entered.sp_type === "FEDEX" && cart.entered.sp_id
                  ? `https://www.fedex.com/apps/fedextrack/?action=track&trackingnumber=${Number(
                      cart.entered.sp_id
                    )}&cntry_code=kr&locale=ko_KR`
                  : cart.entered.sp_type === "UPS" && cart.entered.sp_id
                  ? `http://wwwapps.ups.com/WebTracking/track?track=yes&trackNums=${Number(
                      cart.entered.sp_id
                    )}`
                  : null
                : null
            }
            target="_blank"
            rel="noreferrer"
          >
            <Box className="order-list__shipping-box cursor">배송추적</Box>
          </a>
        ) : null}
      </>
    );
  }
  function showStatus(cart) {
    const ctStatus = ["배송", "부분배송", "부분재고", "송출대기", "완료"];
    let itemStatus = cart.ct_status;
    if (ctStatus.includes(cart.ct_status)) {
      if (cart.release[0]) {
        itemStatus = cart.release[0].cr_status;
      }
    } else if (cart.entered) {
      if (cart.entered.ent_status) {
        itemStatus = cart.entered.ent_status;
      }
    }

    return (
      <>
        <Box className="order-list__cart-item flex-center" color="gray">
          {itemStatus}
        </Box>
      </>
    );
  }
  return (
    <>
      {showCartList == true ? (
        order.carts.length === 0 ? (
          <Box className="order-list__cart-container">
            <Box className="order-list__cart-item flex-center">
              {`( ${order.od_time} )`}
            </Box>
            <Box className="flex-center" fontSize="14px!important" color="blue">
              데이터가 없습니다.
            </Box>
            <Box className="flex-center" width="100px"></Box>
            <Box className="order-list__cart-item" textAlign="center"></Box>
            <Box className="order-list__cart-item flex-center"></Box>
          </Box>
        ) : (
          order.carts.map((cart, i) =>
            i == 0 || i == 1 || i == 2 || i == 3 || i == 4 ? (
              <Box className="order-list__cart-container" key={i}>
                <Box className="order-list__cart-item flex-center">
                  {i == 0 ? (
                    <Box className="order-list__cart-info-container">
                      <Box
                        className="order-list__cart-info flex-between"
                        padding="0px 20px"
                        fontSize="12.4px"
                        mb="5px"
                      >
                        <Text fontWeight="bold" color="black" mr="5px">
                          주문번호:
                        </Text>
                        <Link
                          href={`/mypage/order/${order.od_id}`}
                          color="blue"
                        >
                          {order.od_id}
                        </Link>
                      </Box>
                      <Box
                        className="order-list__cart-info flex-between"
                        mb="5px"
                        pr="40px"
                      >
                        <Text>주문날짜:</Text>
                        <Text>{order.od_time}</Text>
                      </Box>

                      <Box
                        className="order-list__cart-info flex-between"
                        mb="5px"
                        pr="50px"
                      >
                        <Text>결제방법: </Text>
                        <Text>{order.od_settle_case}</Text>
                      </Box>
                      <Box
                        className="order-list__cart-info flex-between"
                        mb="5px"
                        width="100%"
                        pr="60px"
                      >
                        <Text>주문상태: </Text>
                        <Text
                          color={
                            order.od_status === "완료"
                              ? "green"
                              : order.od_status === "취소"
                              ? "red"
                              : "gray"
                          }
                        >
                          {order.od_status}
                        </Text>
                      </Box>
                      <Box className="order-list__cart-info flex-between">
                        <Text>주문금액: </Text>
                        <Text>{`${Number(
                          order.od_receipt_price
                        ).toLocaleString()} 원`}</Text>
                      </Box>
                    </Box>
                  ) : null}
                </Box>

                <Box className=" flex-start" pl="30px">
                  {cart.it_name}
                </Box>
                <Box className="order-list__cart-price">
                  {cart.ct_unit_price
                    ? `${Number(cart.ct_unit_price).toLocaleString()}원`
                    : null}
                </Box>
                <Box className="order-list__cart-item flex-center">
                  {showStatus(cart)}
                </Box>
                <Box
                  className="order-list__cart-item flex-center"
                  width="100px"
                >
                  {showTrack(cart)}
                </Box>
              </Box>
            ) : i === 5 ? (
              <Box className="order-list__cart-container" key={i}>
                <Box className="order-list__cart-item "></Box>
                <button
                  className=" flex-center"
                  style={{ color: "gray" }}
                  onClick={() => setShowCartList(false)}
                >
                  더보기
                </button>
                <Box className="flex-center" width="100px"></Box>
                <Box className="order-list__cart-item" textAlign="center"></Box>
                <Box className="order-list__cart-item flex-center"></Box>
              </Box>
            ) : null
          )
        )
      ) : (
        // =================== 열기 했을때 ========================
        order.carts.map((cart, i) => (
          <>
            <Box className="order-list__cart-container" key={i}>
              <Box className="order-list__cart-item flex-center">
                {i == 0 ? (
                  <Box className="order-list__cart-info-container">
                    <Box
                      className="order-list__cart-info flex-between"
                      padding="0px 20px"
                      fontSize="12.4px"
                      mb="5px"
                    >
                      <Text fontWeight="bold" color="black" mr="5px">
                        주문번호:
                      </Text>
                      <Link href={`/mypage/order/${order.od_id}`} color="blue">
                        {order.od_id}
                      </Link>
                    </Box>
                    <Box
                      className="order-list__cart-info flex-between"
                      mb="5px"
                      pr="40px"
                    >
                      <Text>주문날짜:</Text>
                      <Text>{order.od_time}</Text>
                    </Box>

                    <Box
                      className="order-list__cart-info flex-between"
                      mb="5px"
                      pr="50px"
                    >
                      <Text>결제방법: </Text>
                      <Text>{order.od_settle_case}</Text>
                    </Box>
                    <Box
                      className="order-list__cart-info flex-between"
                      mb="5px"
                      width="100%"
                      pr="60px"
                    >
                      <Text>주문상태: </Text>
                      <Text>{order.od_status}</Text>
                    </Box>
                    <Box className="order-list__cart-info flex-between">
                      <Text>주문금액: </Text>
                      <Text>{`${Number(
                        order.od_receipt_price
                      ).toLocaleString()} 원`}</Text>
                    </Box>
                  </Box>
                ) : null}
              </Box>

              <Box className=" flex-start" pl="30px">
                {cart.it_name}
              </Box>
              <Box className="order-list__cart-price">
                {`${Number(cart.ct_unit_price).toLocaleString()}원`}
              </Box>
              <Box className="order-list__cart-item flex-center">
                {showStatus(cart)}
              </Box>
              <Box className="order-list__cart-item flex-center" width="100px">
                {showTrack(cart)}
              </Box>
            </Box>
            {order.carts.length - 1 == i ? (
              <Box className="order-list__cart-container" key={i}>
                <Box className="order-list__cart-item "></Box>
                <button
                  className=" flex-center"
                  style={{ color: "gray" }}
                  onClick={() => setShowCartList(true)}
                >
                  닫기
                </button>
                <Box className="flex-center" width="100px"></Box>
                <Box className="order-list__cart-item" textAlign="center"></Box>
                <Box className="order-list__cart-item flex-center"></Box>
              </Box>
            ) : null}
          </>
        ))
      )}
    </>
  );
}
