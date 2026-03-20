// components/price_list.js
import React from "react";
import { List, ListItem, Box, Text, Link } from "@chakra-ui/react";
import { logo, Goto, period } from "./search";

// ====================
// 🔧 판매사 로고 + 링크 조건 분기 함수
// ====================
function getLogoLink(pics, data, isLogin, CombineBotAsked) {
  const stockNo = pics.stock_no;
  const itId = pics.it_id;

  const manufacturerName = data.manufacturer?.toLowerCase() || "";

  // 🔹 컴바인 견적요청 조건
  const shouldAskCombine =
    pics.source === "partner" ||
    (pics.source === "pandaparts" && pics.soldout === 2) ||
    (pics.source !== "digikey" && manufacturerName.includes("analog device"));

  // 🔹 판다파츠 + mallview 조건
  const isMallView =
    pics.source === "pandaparts" &&
    (pics.soldout === 1 ||
      pics.isMarketPlace === true ||
      pics.isMarketPlace === false);

  // 🔹 가격 없음 또는 재고 없음
  const isNoStockOrPrice =
    Number(pics.item_price) === 0 || Number(pics.stock) === 0;

  if (shouldAskCombine) {
    return (
      <Link onClick={() => CombineBotAsked(isLogin, data, pics)}>
        {pics.soldout === 2 || pics.isMarketPlace ? (
          <img src="/images/brand/logo_partner.png" />
        ) : (
          logo(pics)
        )}
      </Link>
    );
  }

  if (isMallView) {
    return (
      <Link href={`/parts/mallview/${itId}`}>
        {pics.isMarketPlace ? (
          <img src="/images/brand/logo_partner.png" />
        ) : (
          logo(pics)
        )}
      </Link>
    );
  }

  if (isNoStockOrPrice) {
    return <Link href={`/parts/view/ON${stockNo}`}>{logo(pics)}</Link>;
  }

  return <Link href={`/parts/view/PD${stockNo}`}>{logo(pics)}</Link>;
}

// ====================
// ✅ Main Component
// ====================
export default function PriceList({ data, isLogin, CombineBotAsked, keyword }) {
  return (
    <List>
      {data.price.length > 0 &&
        data.price.map((pics) => (
          <ListItem
            key={pics.stock_no}
            className="search_list_provider flex-around"
          >
            {/* ===== 1. 판매사 로고 및 부가정보 영역 ===== */}
            <Box className="search_list_provider_1st">
              {/* 🔹 판매사 로고 및 링크 조건 분기 */}
              <Text className="flex-center" width={100}>
                {getLogoLink(pics, data, isLogin, CombineBotAsked)}
              </Text>

              {/* 🔹 바로출고 표시 */}
              {pics.source === "pandaparts" && pics.location === "국내" ? (
                <Box className="search_list_provider_onday flex-center">
                  <span>바로출고</span>
                </Box>
              ) : (
                <Box className="search_list_provider_onday_non" />
              )}

              {/* 🔹 재고 표시 */}
              <Text className="flex-center" width={150}>
                {pics.soldout === 1
                  ? "재고 0"
                  : `재고 ${pics.stock.toLocaleString()}`}
              </Text>

              {/* 🔹 패키징 정보 */}
              <Text className="flex-center" color="gray" width={150}>
                {pics.packaging}
              </Text>
            </Box>

            {/* ===== 2. 가격 및 출고 정보 영역 ===== */}
            <Box className="search_list_provider_2nd">
              <Box className="search_list_provider_price">
                {/* 🔹 기본 가격 표시 */}
                <Box className="search_list_provider_price_infos">
                  <Text>{pics.moq.toLocaleString()}개:</Text>
                  {(pics.source === "partner" && pics.price === 0) ||
                  pics.soldout === 2 ? (
                    <Text textAlign="right!important">
                      <Box className="search-special">특가제공</Box>
                    </Text>
                  ) : (
                    <Text textAlign="right!important">
                      {pics.source === "pandaparts" &&
                      pics.item_price !== undefined &&
                      pics.item_price !== 0
                        ? pics.item_price.toLocaleString()
                        : pics.price.toLocaleString()}
                    </Text>
                  )}
                </Box>

                {/* 🔹 회원혜택가 표시 (재고공유 제품은 제외) */}
                {pics.soldout !== 2 && (
                  <Box
                    color="#E53E3E"
                    className="search_list_provider_price_infos"
                  >
                    <Text>회원혜택가:</Text>
                    <Text textAlign="right!important">
                      {pics.source === "pandaparts" &&
                      pics.item_hook_price !== undefined &&
                      pics.item_hook_price !== 0
                        ? pics.item_hook_price.toLocaleString()
                        : pics.hook_price.toLocaleString()}
                    </Text>
                  </Box>
                )}
              </Box>

              {/* 🔹 상품 위치 */}
              <Text className="flex-center" width={150}>
                {pics.location}
              </Text>

              {/* 🔹 입고일자 or 출고 예정 */}
              <Box className="search_list_provider_export">
                {pics.soldout === 1 ? (
                  <>
                    <Text>입고시</Text>
                    <Text color="#E53E3E">출고 예정</Text>
                  </>
                ) : (
                  <Text>{period(pics)}</Text>
                )}
              </Box>
            </Box>

            {/* ===== 3. 주문 버튼 영역 ===== */}
            {pics.soldout === 1 ? (
              <a
                className="search_list_provider_3rd back_order_btn"
                href={`/parts/mallview/${pics.it_id}`}
              >
                Back-Order
              </a>
            ) : pics.soldout === 2 ? (
              <Link
                className="search_list_provider_3rd back_order_btn inventory_btn"
                onClick={() => CombineBotAsked(isLogin, data, pics)}
              >
                컴바인 견적요청
              </Link>
            ) : (
              <Box className="search_list_provider_3rd">
                {Goto(pics, data, isLogin, keyword)}
              </Box>
            )}
          </ListItem>
        ))}
    </List>
  );
}
