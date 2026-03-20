import { useRouter } from "next/router";
import { Link, Box } from "@chakra-ui/react";
import { GetCookie } from "../provider/common";
import axios from "axios";
import { useCallback } from "react";

const Goto = ({ pics, data, isLoginCheck, keyword }) => {
  const router = useRouter();

  const CombineBotAsked = useCallback(async () => {
    if (isLoginCheck === "1") {
      try {
        const body = [
          {
            it_id: data.it_id,
            it_brand: data.manufacturer,
            it_name: data.pn,
            it_maker: data.source,
            qty: pics.stock,
          },
        ];

        const result = await axios.post(
          `${process.env.PANDA_API_URL}/api/mall/insertQuoteLists`,
          body,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${await GetCookie("token")}`,
            },
          }
        );

        if (result.data.status === 200) {
          if (
            window.confirm(
              "견적바구니에 저장되었습니다. 견적바구니로 이동하시겠습니까?"
            )
          ) {
            router.push(`/marketplace/cart`);
          }
        } else {
          alert("견적바구니에 저장이 실패하였습니다.");
        }
      } catch (error) {
        console.error("⛔ CombineBotAsked Error:", error);
        alert("견적바구니에 저장이 실패하였습니다.");
      }
    } else {
      const href = `/auth/login?before=/search/lists?keyword=${encodeURIComponent(
        keyword
      )}`;
      router.push(href);
    }
  }, [isLoginCheck, data, pics, keyword, router]);

  // 🔽 조건별 렌더링
  const renderInquiryButton = () => (
    <Link
      className="flex-center"
      style={{ margin: "0 5px" }}
      bg="#111"
      _hover={{ bg: "#71717b;" }}
    >
      <Box onClick={CombineBotAsked}>판다봇 견적요청</Box>
    </Link>
  );

  const renderBuyButton = (href) => (
    <Link
      className="flex-center"
      href={href}
      bg="#E53E3E"
      _hover={{ bg: "#c0392b" }}
    >
      구매하러가기
    </Link>
  );

  if (pics.source === "partner") return renderInquiryButton();

  if (
    pics.source === "pandaparts" &&
    pics.item_price !== undefined &&
    pics.item_price !== 0
  )
    return renderBuyButton(`/parts/mallview/${pics.it_id}`);

  if (Number(pics.stock) === 0 || Number(pics.price) === 0)
    return renderInquiryButton();

  if (pics.source === "pandaparts")
    return renderBuyButton(`/parts/view/ON${pics.stock_no}`);

  if (
    pics.source !== "digikey" &&
    data.manufacturer?.toLowerCase().includes("analog device")
  )
    return renderInquiryButton();

  return renderBuyButton(`/parts/view/PD${pics.stock_no}`);
};

export default Goto;
