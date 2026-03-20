import {
  Box,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Text,
} from "@chakra-ui/react";
import Link from "next/link";
import BaseLayout from "../../components/base_layout";
import EstimateNav from "../../components/navi/estimate_nav";
import React, { useState, useEffect } from "react";
import { getEstimateData } from "../api/estimate";
import { isMemberCheck } from "../../provider/auth";
import Pagination from "react-js-pagination";
import Loading from "../../components/Loading";

export default function EstimateList() {
  const [loadingShow, setLoadingShow] = useState(true);
  const [estimateData, setEstimateData] = useState([]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(1);

  useEffect(() => {
    isMemberCheck();
    showEstimate();
  }, [page]);

  // 견적내역 데이터 불러오기
  const showEstimate = async () => {
    try {
      const res = await getEstimateData(page);
      setPerPage(res.per_page);
      setTotal(res.total);
      setEstimateData(res.data);
      setLoadingShow(false);
    } catch (e) {
      setLoadingShow(false);
    }
  };

  // 현재 페이지 나타내는 함수
  const handlePageChange = (page) => setPage(page);

  return (
    <BaseLayout>
      <Loading loadingShow={loadingShow} />
      <EstimateNav />
      <Box className="base_container">
        <Box className="center">
          <Box className="estimate-list__container">
            <Heading as="h4" size="lg" color="#333" letterSpacing="-2px">
              견적내역
            </Heading>
            <Box className="estimate-list_wrap">
              <Box
                bg="#fff"
                color="#333"
                mt="2"
                fontSize="13"
                className="layout-body flex-center"
              >
                <Table variant="simple">
                  <Thead>
                    <Tr bg="#f9f9f9">
                      <Th className="estimate-list__table_num">순번</Th>
                      <Th className="estimate-list__table_es_name">견적서명</Th>
                      <Th className="estimate-list__table_es_cnt">
                        견적요청 부품수
                      </Th>
                      <Th className="estimate-list__table_price_cnt">
                        주문가능 부품수
                      </Th>
                      <Th className="estimate-list__table_reg_date">
                        견적등록일시
                      </Th>
                      <Th className="estimate-list__table_alarm_flag">
                        견적진행여부
                      </Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {estimateData.length > 0 ? (
                      estimateData.map((e, i) => (
                        <Tr key={e.es_id}>
                          <Td className="estimate-list__table_num">{i + 1}</Td>
                          <Td className="estimate-list__table_es_name">
                            <Link href={`/estimate/detail?es_id=${e.es_id}`}>
                              <Text color="#337AB7" className="cursor">
                                {e.es_name || "없음"}
                              </Text>
                            </Link>
                          </Td>
                          <Td className="estimate-list__table_es_cnt">
                            {e.es_cnt || 0}
                          </Td>
                          <Td className="estimate-list__table_price_cnt">
                            {e.price_cnt || 0}
                          </Td>
                          <Td className="estimate-list__table_reg_date">
                            {e.reg_date.substr(0, 10)}
                          </Td>
                          <Td
                            className="estimate-list__table_alarm_flag flex-center"
                            pl="50px"
                          >
                            {e.alarm_flag === "Y" ? (
                              <Box className="qna-status-box checked flex-center">
                                견적완료
                              </Box>
                            ) : (
                              <Box className="qna-status-box flex-center">
                                견적대기
                              </Box>
                            )}
                          </Td>
                        </Tr>
                      ))
                    ) : (
                      <>
                        <Td />
                        <Td />
                        <Td />
                        <Td textAlign="right" pt="10px">
                          등록된 견적내역이 없습니다
                        </Td>
                      </>
                    )}
                  </Tbody>
                </Table>
              </Box>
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
          </Box>
        </Box>
      </Box>
    </BaseLayout>
  );
}
