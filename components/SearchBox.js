import {
  Box,
  Text,
  Select
} from "@chakra-ui/react";
import React, { useState, useEffect, useCallback } from "react";
import Btn from "./common/btn";
import WriteInput from "./common/writeInput";
import { inputSearch } from "../provider/mypage";
import styles from "../styles/modules/Btn.module.css";

export default function SearchBox({}) {
  const [text, setText] = useState("");
  const [target, setTarget] = useState('xx');

    // 검색
    const searchText = useCallback((e) => {
      setText(e.target.value);
    });
    const _handleSearch = async () => {
      const searchData = await inputSearch(text);
      setData(searchData);
    };
    // 날짜 연산 함수
    const _handle15day = () => {
      const today = new Date();
      const newDay = new Date();
      return setStartDate(newDay.setDate(today.getDate() - 15));
    };
    const _handle30day = () => {
      const today = new Date();
      const newDay = new Date();
      return setStartDate(newDay.setDate(today.getDate() - 30));
    };
    const _handle90day = () => {
      const today = new Date();
      const newDay = new Date();
      return setStartDate(newDay.setDate(today.getDate() - 90));
    };
    const _handle180day = () => {
      const today = new Date();
      const newDay = new Date();
      return setStartDate(newDay.setDate(today.getDate() - 180));
    };
    const onSelect = (e) => setTarget(e.target.value)

  return (
      <>
        <Box className="order-Header__box flex-center">
        <Box className="order-Header__search">
        <Select placeholder='선택' width='120px' onChange={onSelect}>
            <option value='od_id'>주문번호</option>
            <option value='it_name'>상품명</option>
            <option value='purchase_no'>구매주문번호</option>
        </Select>
          <Box className="order-Header__search__right">
            <WriteInput
              example="주문번호, 상품명, 구매주문번호 등"
              writeEvent={searchText}
              writeValue={text}
            />
            <Btn text='조회' clickEvent={_handleSearch}/>
          </Box>
            </Box>
        {/* <Box className="order-Header__date">
            <Box className="flex-center">
              <Text>조회기간</Text>
            </Box>
            <Box className="order-Header__date__right flex-center">
              <Button onClick={_handle15day}>15일</Button>
              <Button onClick={_handle30day}>1개월</Button>
              <Button onClick={_handle90day}>3개월</Button>
              <Button onClick={_handle180day}>6개월</Button>
              <DatePicker
                className="order-Header__date__calendar"
                selected={startDate}
                onChange={(date) => setStartDate(date)}
              />
              <Text> ~ </Text>
              <DatePicker
                className="order-Header__date__calendar flex-center"
                selected={endDate}
                onChange={(date) => setEndDate(date)}
              />
            </Box>
          </Box> */}
      </Box>
    </>
  );
}
