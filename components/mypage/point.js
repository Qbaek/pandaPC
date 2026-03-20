/* eslint-disable @next/next/no-html-link-for-pages */
import {
  Box,
  Text,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  useDisclosure,
  Input,
  Button,
  Checkbox,
  ModalFooter,
  Center,
} from "@chakra-ui/react";
import React, { useState, useEffect, useCallback } from "react";
import { GetCookie } from "../../provider/common";
import Pagination from "react-js-pagination";
import DaumPostcode from "react-daum-postcode";
const axios = require("axios").default;

function Point() {
  // 포인트 사용
  const [data_point_list, setData_point_list] = useState([]);
  const [pointPage, setPointPage] = useState(1);
  const [pointTotal, setPointTotal] = useState("");
  const [pointPerPage, setPointPerPage] = useState(5);
  const [payPoint, setPayPoint] = useState("");
  const [usePoint, setUsePoint] = useState("");

  useEffect(() => {
    // 가장 최신 내역 견적 내역 조회
    getPointData();
  }, [pointPage]);

  // 포인트
  // 전체 포인트 데이터 불러오기
  const getPointData = async () => {
    const URL =
      process.env.PANDA_API_URL +
      `/api/point?type=user&page=${pointPage}&offset=${pointPerPage}`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${await GetCookie("token")}`,
      },
    });
    setData_point_list(res.data.list);
    setPointTotal(res.data.total);
    setPayPoint(res.data.point.available_point);
    setUsePoint(Number(res.data.point.used_point));
  };

  // 포인트 현재 페이지 나타내는 함수
  const handlePointPageChange = (pointPage) => {
    setPointPage(pointPage);
  };

  return (
    <>
      <div className="mypage_point_view">
        <ul>
          <li>
            <img src="https://dkflthf123.cdn-nhncommerce.com/data/skin/front/moment/img/icon/mypage/icon_mileage.png" />
            <span>지급 포인트</span>
            <p>{payPoint.toLocaleString()}</p>
          </li>
          <li>
            <img src="https://dkflthf123.cdn-nhncommerce.com/data/skin/front/moment/img/icon/mypage/icon_balance.png" />
            <span>사용 포인트</span>
            <p>{usePoint.toLocaleString()}</p>
          </li>
        </ul>
      </div>

      <table className="mypage_point_table">
        <thead className="mypage_coupon_head">
          <tr>
            <th>날짜</th>
            <th>내용</th>
            <th>지급포인트</th>
            <th>사용포인트</th>
            <th>만료일</th>
          </tr>
        </thead>

        <tbody className="mypage_coupon_body">
          {data_point_list.length > 0 ? (
            data_point_list.map((point, index) => (
              <tr key={index}>
                {" "}
                <td>
                  <span>
                    {point.po_datetime.toLocaleString().split("T")[0]}
                  </span>
                  {/* point 객체 접근 */}
                </td>
                <td>{point.po_content}</td>
                <td>{point.po_mb_point.toLocaleString()}</td>
                <td>
                  <span>{point.po_use_point.toLocaleString()}</span>
                </td>
                <td>
                  <span>{point.po_expire_date}</span>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5}>포인트 지급 내역이 없습니다.</td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="mypage_point_mobile">
        {data_point_list.length > 0 ? (
          data_point_list.map((point, index) => (
            <ul>
              <li key={index} className="mypage_point_items">
                <div className="point_items_date">
                  <span>날짜 :</span>
                  <p> {point.po_datetime.toLocaleString().split("T")[0]}</p>
                  {/* point 객체 접근 */}
                </div>
                <div className="point_items_content">
                  <span>내용 : </span>
                  <p> {point.po_content}</p>
                </div>
                <div className="point_items_receive">
                  <span>지급포인트 :</span>
                  <p>{point.po_mb_point.toLocaleString()}</p>
                </div>
                <div className="point_items_used">
                  <span>사용포인트 :</span>
                  <p>{point.po_use_point.toLocaleString()}</p>
                </div>
                <div className="point_items_due">
                  <span>민료일 :</span>
                  <p>{point.po_expire_date}</p>
                </div>
              </li>
            </ul>
          ))
        ) : (
          <div className="mypage_point_no_items">
            <p>포인트 지급 내역이 없습니다.</p>
          </div>
        )}
      </div>
      {data_point_list.length > 0 ? (
        <Pagination
          activePage={pointPage}
          itemsCountPerPage={pointPerPage}
          totalItemsCount={pointTotal}
          pageRangeDisplayed={5}
          prevPageText={"‹"}
          nextPageText={"›"}
          onChange={handlePointPageChange}
        />
      ) : (
        ""
      )}
    </>
  );
}

export default Point;
