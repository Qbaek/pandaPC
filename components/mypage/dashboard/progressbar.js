import { useEffect, useState } from "react";
import { GetCookie } from "../../../provider/common";
const axios = require("axios").default;

function ProgressBar() {
  const [data, setData] = useState(null);
  const [text, setText] = useState("");

  useEffect(() => {
    getLastOrderHistory();
  }, []);

  const getLastOrderHistory = async () => {
    const URL =
      process.env.PANDA_API_URL +
      `/api/order/mypageDashboardOrderList?page=1&offset=1&search=${text}`;

    try {
      const res = await axios.get(URL, {
        headers: {
          Authorization: `Bearer ${await GetCookie("token")}`,
        },
      });
      if (res.data.data.contents.length > 0) {
        setData(res.data.data.contents);
        getOrderListPicture(res.data.data.contents);
      }
    } catch (e) {
      console.log("err " + e);
    }
  };

  const getOrderListPicture = async (data) => {
    if (data.length !== 0) {
      if (
        data[0].od_status === "입금" ||
        data[0].od_status === "준비" ||
        data[0].od_status === "진행"
      ) {
        // 지금 이 두줄만 html 에 다가 기입
        $(".track-line .tab-circle-container .order").eq(0).addClass("active");
        $(".track-line .tab-circle-container .order").eq(0).text("✔");

        $(".track-line .tab-circle-container .ordering")
          .eq(0)
          .css(
            "background",
            "linear-gradient(to right, #AED6F1,#85C1E9,#5DADE2)"
          );
        $(".track-line .tab-circle-container .delivery")
          .eq(0)
          .css("background", "#ccc");
        $(".track-line .tab-circle-container .shipping")
          .eq(0)
          .css("background", "#ccc");
        $(".track-line .tab-circle-container .completion")
          .eq(0)
          .css("background", "#ccc");
        $(".track-line .tab-circle-container .order")
          .eq(0)
          .css("background", "linear-gradient(to right, #5DADE2, #3498DB");
        $(".track-line .tab-circle-container .ship")
          .eq(0)
          .css("background", "#fff");
        $(".track-line .tab-circle-container .deliver")
          .eq(0)
          .css("background", "#fff");
        $(".track-line .tab-circle-container .complete")
          .eq(0)
          .css("background", "#fff");
      } else {
        $(".track-line .tab-circle-container .order")
          .eq(0)
          .removeClass("active");
        $(".track-line .tab-circle-container .order").eq(0).text("");
      }

      // 발주
      if (data[0].od_status === "발주") {
        $(".track-line .tab-circle-container .ship").eq(0).addClass("active");
        $(".track-line .tab-circle-container .ship").eq(0).text("✔");
        $(".track-line .tab-circle-container .ordering")
          .eq(0)
          .css(
            "background",
            "linear-gradient(to right, #AED6F1,#85C1E9,#5DADE2)"
          );
        $(".track-line .tab-circle-container .shipping")
          .eq(0)
          .css("background", "linear-gradient(to right, #5DADE2,#3498DB)");
        $(".track-line .tab-circle-container .delivery")
          .eq(0)
          .css("background", "#ccc");
        $(".track-line .tab-circle-container .completion")
          .eq(0)
          .css("background", "#ccc");

        $(".track-line .tab-circle-container .order")
          .eq(0)
          .css("background", "#fff");
        $(".track-line .tab-circle-container .ship")
          .eq(0)
          .css("background", "linear-gradient(to right, #3498DB, #2E86C1");

        $(".track-line .tab-circle-container .deliver")
          .eq(0)
          .css("background", "#fff");

        $(".track-line .tab-circle-container .complete")
          .eq(0)
          .css("background", "#fff");
      } else {
        $(".track-line .tab-circle-container .ship")
          .eq(0)
          .removeClass("active");
        $(".track-line .tab-circle-container .ship").eq(0).text("");
      }
      // 선ㄱ
      if (
        data[0].od_status === "선적" ||
        data[0].od_status === "재고" ||
        data[0].od_status === "부분재고"
      ) {
        $(".track-line .tab-circle-container .deliver")
          .eq(0)
          .addClass("active");
        $(".track-line .tab-circle-container .deliver").eq(0).text("✔");
        $(".track-line .tab-circle-container .ordering")
          .eq(0)
          .css(
            "background",
            "linear-gradient(to right, #AED6F1,#85C1E9,#5DADE2)"
          );
        $(".track-line .tab-circle-container .shipping")
          .eq(0)
          .css("background", "linear-gradient(to right, #5DADE2,#3498DB)");
        $(".track-line .tab-circle-container .delivery")
          .eq(0)
          .css("background", "linear-gradient(to right,#3498DB,#2E86C1)");
        $(".track-line .tab-circle-container .completion")
          .eq(0)
          .css("background", "#ccc");

        $(".track-line .tab-circle-container .order")
          .eq(0)
          .css("background", "#fff");
        $(".track-line .tab-circle-container .ship")
          .eq(0)
          .css("background", "#fff");
        $(".track-line .tab-circle-container .deliver")
          .eq(0)
          .css("background", "linear-gradient(to right, #2E86C1, #2874A6");
        $(".track-line .tab-circle-container .complete")
          .eq(0)
          .css("background", "#fff");
      } else {
        $(".track-line .tab-circle-container .deliver")
          .eq(0)
          .removeClass("active");
        $(".track-line .tab-circle-container .deliver").eq(0).text("");
      }
      // 배송
      if (
        data[0].od_status === "완료" ||
        data[0].od_status === "배송" ||
        data[0].od_status === "부분배송" ||
        data[0].od_status === "직배송"
      ) {
        $(".track-line .tab-circle-container .complete")
          .eq(0)
          .addClass("active");
        $(".track-line .tab-circle-container .complete").eq(0).text("✔");
        $(".track-line .tab-circle-container .ordering")
          .eq(0)
          .css(
            "background",
            "linear-gradient(to right, #AED6F1,#85C1E9,#5DADE2)"
          );

        $(".track-line .tab-circle-container .shipping")
          .eq(0)
          .css("background", "linear-gradient(to right, #5DADE2,#3498DB)");
        $(".track-line .tab-circle-container .delivery")
          .eq(0)
          .css("background", "linear-gradient(to right,#3498DB,#2E86C1)");

        $(".track-line .tab-circle-container .completion")
          .eq(0)
          .css("background", "linear-gradient(to right,#2E86C1,#2874A6)");

        $(".track-line .tab-circle-container .order")
          .eq(0)
          .css("background", "#fff");
        $(".track-line .tab-circle-container .ship")
          .eq(0)
          .css("background", "#fff");
        $(".track-line .tab-circle-container .deliver")
          .eq(0)
          .css("background", "#fff");
        $(".track-line .tab-circle-container .complete")
          .eq(0)
          .css("background", "linear-gradient(to right, #2874A6, #21618C");
      } else {
        $(".track-line .tab-circle-container .complete")
          .eq(0)
          .removeClass("active");
        $(".track-line .tab-circle-container .complete").eq(0).text("");
      }
    }
  };

  return (
    <>
      <div className="track-line">
        <div className="container">
          <div>
            <div className="tab-circle-container ordering">
              <div className="tab-circle order"></div>
              <div className="ordering"></div>
            </div>
            <div className="tab-circle-container shipping">
              <div className="tab-circle ship"></div>
              <div className="shipping"></div>
            </div>
            <div className="tab-circle-container delivery">
              <div className="tab-circle deliver"></div>
              <div className="delivery"></div>
            </div>
            <div className="tab-circle-container completion">
              <div className="tab-circle complete"></div>
              <div className="completion"></div>
            </div>
          </div>
          <div id="track-line">
            <div>
              <span>주문</span>
            </div>
            <div>
              <span>발주</span>
            </div>
            <div>
              <span>선적</span>
            </div>
            <div>
              <span>배송</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ProgressBar;
