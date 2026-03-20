import { useState, useEffect } from "react";

export default function TopButton(props) {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [showButton, setShowButton] = useState(true);

  const scrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {}, []);

  return (
    <>
      <div className="scroll_container">
        {/* <button id="top" onClick={scrollTop} type="button">
          ^
        </button> */}
        <button id="saleBtn">
          <i className="xi-plus-thin"></i>
        </button>
      </div>
    </>
  );
}
