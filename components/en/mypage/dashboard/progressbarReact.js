function ProgressBarReact({ order_status }) {
  // 주문
  const renderOrderTracking = () => (
    <div>
      <div className="tab-circle-container ordering">
        <div
          className="tab-circle order active"
          style={{
            background:
              "linear-gradient(to right, rgb(93, 173, 226), rgb(52, 152, 219))",
          }}
        >
          ✔
        </div>
        <div
          className="ordering"
          style={{
            background:
              "linear-gradient(to right, rgb(174, 214, 241), rgb(133, 193, 233), rgb(93, 173, 226))",
          }}
        ></div>
      </div>
      <div className="tab-circle-container shipping">
        <div
          className="tab-circle ship"
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="shipping"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>
      <div className="tab-circle-container delivery">
        <div
          className="tab-circle deliver"
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="delivery"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>
      <div className="tab-circle-container completion">
        <div
          className="tab-circle complete"
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="completion"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>
    </div>
  );
  // 발주
  const renderOrderingTracking = () => (
    <div>
      <div className="tab-circle-container ordering">
        <div
          className="tab-circle order"
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="ordering"
          style={{
            background:
              "linear-gradient(to right, rgb(174, 214, 241), rgb(133, 193, 233), rgb(93, 173, 226))",
          }}
        ></div>
      </div>

      <div className="tab-circle-container shipping">
        <div
          className="tab-circle ship active"
          style={{
            background:
              "linear-gradient(to right, rgb(52, 152, 219), rgb(46, 134, 193))",
          }}
        >
          ✔
        </div>
        <div
          className="shipping"
          style={{
            background:
              "linear-gradient(to right, rgb(93, 173, 226), rgb(52, 152, 219))",
          }}
        ></div>
      </div>

      <div className="tab-circle-container delivery">
        <div
          className="tab-circle deliver"
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="delivery"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>

      <div className="tab-circle-container completion">
        <div
          className="tab-circle complete"
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="completion"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>
    </div>
  );
  // 선적
  const renderShippingTracking = () => (
    <div>
      <div className="tab-circle-container ordering">
        <div
          className="tab-circle order"
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="ordering"
          style={{
            background:
              "linear-gradient(to right, rgb(174, 214, 241), rgb(133, 193, 233), rgb(93, 173, 226))",
          }}
        ></div>
      </div>

      <div className="tab-circle-container shipping">
        <div
          className="tab-circle ship"
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="shipping"
          style={{
            background:
              "linear-gradient(to right, rgb(93, 173, 226), rgb(52, 152, 219))",
          }}
        ></div>
      </div>

      <div className="tab-circle-container delivery">
        <div
          className="tab-circle deliver active"
          style={{
            background:
              "linear-gradient(to right, rgb(46, 134, 193), rgb(40, 116, 166))",
          }}
        >
          ✔
        </div>
        <div
          className="delivery"
          style={{
            background:
              "linear-gradient(to right, rgb(52, 152, 219), rgb(46, 134, 193))",
          }}
        ></div>
      </div>

      <div className="tab-circle-container completion">
        <div
          className="tab-circle complete"
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="completion"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>
    </div>
  );

  // 배송
  const renderDeliveryTracking = () => (
    <div>
      <div className="tab-circle-container ordering">
        <div
          className="tab-circle order"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
        <div
          className="ordering"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>

      <div className="tab-circle-container shipping">
        <div
          className="tab-circle ship"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
        <div
          className="shipping"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>

      <div className="tab-circle-container delivery">
        <div
          className="tab-circle deliver"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
        <div
          className="delivery"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>

      <div className="tab-circle-container completion">
        <div
          className="tab-circle complete"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        >
          ✔
        </div>
        <div
          className="completion"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>
    </div>
  );

  const renderCancelTracking = () => (
    <div>
      <div className="tab-circle-container ordering">
        <div
          className="tab-circle order "
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="ordering"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>
      <div className="tab-circle-container shipping">
        <div
          className="tab-circle ship"
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="shipping"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>
      <div className="tab-circle-container delivery">
        <div
          className="tab-circle deliver"
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="delivery"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>
      <div className="tab-circle-container completion">
        <div
          className="tab-circle complete"
          style={{
            background: "rgb(255, 255, 255)",
          }}
        ></div>
        <div
          className="completion"
          style={{
            background: "rgb(204, 204, 204)",
          }}
        ></div>
      </div>
    </div>
  );

  // 조건에 따른 렌더링
  const renderTracking = () => {
    if (
      order_status === "입금" ||
      order_status === "준비" ||
      order_status === "진행"
    ) {
      return renderOrderTracking();
    } else if (order_status === "발주") {
      return renderOrderingTracking();
    } else if (
      order_status === "선적" ||
      order_status === "재고" ||
      order_status === "부분재고"
    ) {
      return renderShippingTracking();
    } else if (
      order_status === "배송" ||
      order_status === "부분배송" ||
      order_status === "직배송" ||
      order_status === "완료"
    ) {
      return renderDeliveryTracking();
    } else if (
      order_status === "임시" ||
      order_status === "취소" ||
      order_status === "오류"
    ) {
      return renderCancelTracking();
    } else {
      return null;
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
          {renderTracking()}

          <div id="track-line">
            <div>
              <span>Order</span>
            </div>
            <div>
              <span>Processing</span>
            </div>
            <div>
              <span>Shipped</span>
            </div>
            <div>
              <span>Complete</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ProgressBarReact;
