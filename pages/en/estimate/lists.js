import { Box, Text, Fade, Stack, useDisclosure } from "@chakra-ui/react";
import BaseLayout from "../../../components/en/index_layout";
import React, { useState, useEffect, useCallback } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { useRouter } from "next/router";
import { getReferrer } from "../../../provider/referrer";
import { GetCookie } from "../../../provider/common";
import { getEstimateData } from "../../api/estimate";
import Pagination from "react-js-pagination";
import Link from "next/link";

const axios = require("axios").default;
export default function EsimateRequest() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(0);
  const [referrer, setReferrer] = useState("");

  const [loadingShow, setLoadingShow] = useState(true);
  const [estimateData, setEstimateData] = useState([]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState("");
  const [total, setTotal] = useState("");
  const [selectedItems, setSelectedItems] = useState([]); // 체크박스 선택
  const [isAllSelected, setIsAllSelected] = useState(false); // 전체 체크박스 선택
  const [quoteName, setQuoteName] = useState([]);

  useEffect(() => {
    checkLogin();
    setReferrer(getReferrer());
    showEstimate();
  }, [page]);

  // 로그인 체크
  const checkLogin = async () => {
    const loginInfo = await GetCookie("isLogin");
    setIsLogin(loginInfo);
  };
  // 견적내역 페이지
  // 견적목록 보여주기
  const showEstimate = async () => {
    try {
      const res = await getEstimateData(page);
      setPerPage(10);
      setTotal(res.total);
      setEstimateData(res.data);
      setLoadingShow(false);
      setIsAllSelected(false);
      setSelectedItems([]);
      setQuoteName([]);
    } catch (e) {
      setLoadingShow(false);
    }
  };

  // 견적내역 페이지 이동
  const handlePageChange = (page) => {
    setSelectedItems([]);
    setIsAllSelected(false);
    setPage(page);
  };

  const deleteQuotation = async (e) => {
    let body = {
      items: selectedItems,
    };

    if (selectedItems.length === 0) {
      alert("Please select the RFQ's to delete.");
      return;
    }
    if (
      confirm(
        "Would you like to delete this item?\n\n" + quoteName + "\n\n\n"
      ) === true
    ) {
      try {
        const url =
          process.env.PANDA_API_URL + "/api/estimate/delDetailedEstimateAll";
        const res = await axios.post(url, body, {
          headers: {
            "content-type": "application/json",
          },
        });

        if (res.status === 201) {
          window.location.reload();
        }
      } catch {
        console.log("error" + e);
      }
    }
  };

  const handleCheckboxChange = (es_id, es_name) => {
    setSelectedItems(
      (prevSelected) =>
        prevSelected.includes(es_id)
          ? prevSelected.filter((id) => id !== es_id) // 선택 해제 시 목록에서 제거
          : [...prevSelected, es_id] // 선택 시 목록에 추가
    );

    setQuoteName(
      (prevSelected) =>
        prevSelected.includes(es_name)
          ? prevSelected.filter((name) => name !== es_name) // 선택 해제 시 목록에서 제거
          : [...prevSelected, es_name] // 선택 시 목록에 추가
    );
  };

  const handleSelectAll = () => {
    if (isAllSelected) {
      // 이미 전체 선택 상태라면, 전체 해제
      setSelectedItems([]);
      setQuoteName([]);
    } else {
      // 전체 선택 시, 현재 페이지의 모든 es_id 선택
      const pageEsIds = estimateData.map((e) => e.es_id);
      setSelectedItems(pageEsIds);

      const pageEsNames = estimateData.map((e) => e.es_name);
      setQuoteName(pageEsNames);
    }
    setIsAllSelected(!isAllSelected); // 전체 선택 상태 토글
  };
  return (
    <BaseLayout>
      <Box className="mypage">
        <Box className="mypage_content quote_content mypage_content_en">
          <div className="center-body">
            <h1>RFQ List</h1>
            <div
              style={{
                maxWidth: "1100px",
                margin: "0 auto",
                height: "50px",
              }}
            >
              <button
                className="estimate_del_btn"
                style={{
                  float: "right",
                  width: "75px",
                  height: "35px",
                  fontWeight: "400",
                  color: "#fff",
                  marginLeft: "10px",
                  backgroundColor: "#E53E3E",
                }}
                onClick={deleteQuotation}
              >
                Delete
              </button>
            </div>
            <table className="quote_lists_table_en_pc">
              <colgroup>
                <col width="1%" />
                <col width="9%" />
                <col width="30%" />
                <col width="15%" />
                <col width="15%" />
                <col width="15%" />
                <col width="15%" />
              </colgroup>
              <thead className="mypage_coupon_head">
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={handleSelectAll}
                    ></input>
                  </th>
                  <th>Number</th>
                  <th>RFQ's Name </th>
                  <th>Requested Parts </th>
                  <th>Available Parts </th>
                  <th>Date </th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody className="quote_list_body">
                {estimateData.length > 0 ? (
                  estimateData.map((e, i) => (
                    <tr key={e.es_id}>
                      <td>
                        <input
                          style={{ width: "unset !important" }}
                          type="checkbox"
                          checked={selectedItems.includes(e.es_id)} // 체크 여부 상태 반영
                          onChange={() =>
                            handleCheckboxChange(e.es_id, e.es_name)
                          } // 체크 상태 변경 시 호출></input>
                        ></input>
                      </td>
                      <td>
                        <span>{i + 1}</span>
                      </td>

                      <td className="quote_list_name">
                        <Link href={`/en/estimate/detail?es_id=${e.es_id}`}>
                          {e.es_name || "없음"}
                        </Link>
                      </td>
                      <td> {e.es_cnt || 0}</td>
                      <td>
                        <span>{e.orderCount || 0}</span>
                      </td>
                      <td>
                        <span>{e.reg_date.substr(0, 10)}</span>
                      </td>
                      <td>
                        {e.alarm_flag === "N" ? (
                          <span className="quote_start">Processing</span>
                        ) : (
                          <span>Completed</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6}>No quotations have been registered.</td>
                  </tr>
                )}
              </tbody>
            </table>
            <Box className="quote_lists_table_en_mobile">
              {estimateData.length > 0 ? (
                estimateData.map((e, i) => (
                  <Box key={e.es_id} className="quote_lists_items">
                    <Box className="quote_items_chk">
                      <input
                        style={{ width: "unset !important" }}
                        type="checkbox"
                        checked={selectedItems.includes(e.es_id)} // 체크 여부 상태 반영
                        onChange={() =>
                          handleCheckboxChange(e.es_id, e.es_name)
                        } // 체크 상태 변경 시 호출></input>
                      ></input>
                    </Box>

                    <Box className="quote_items_name">
                      <Link href={`/en/estimate/detail?es_id=${e.es_id}`}>
                        {e.es_name || "없음"}
                      </Link>
                    </Box>
                    <Box className="quote_items_parts_request">
                      <span>Requested Parts</span>
                      <p> {e.es_cnt || 0}</p>
                    </Box>
                    <Box className="quote_items_parts_order">
                      <span>Available Parts </span>
                      <p>{e.orderCount || 0}</p>
                    </Box>
                    <Box className="quote_items_date_condition">
                      <span>{e.reg_date.substr(0, 10)}</span>
                      {e.alarm_flag === "N" ? (
                        <p className="quote_start">Processing</p>
                      ) : (
                        <p>Completed</p>
                      )}
                    </Box>
                  </Box>
                ))
              ) : (
                <Box className="quote_lists_no_items">
                  <p>No quotations have been registered.</p>
                </Box>
              )}
            </Box>
            <Box marginBottom="20px">
              <Pagination
                activePage={page}
                itemsCountPerPage={perPage}
                totalItemsCount={total}
                pageRangeDisplayed={5}
                prevPageText={"‹"}
                nextPageText={"›"}
                onChange={handlePageChange}
              />
            </Box>
          </div>
        </Box>
      </Box>
    </BaseLayout>
  );
}
