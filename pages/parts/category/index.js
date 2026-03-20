import {
  Box,
  Text,
  Link,
  Heading,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  List,
  ListItem,
  Image,
  Center,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalBody,
} from "@chakra-ui/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useState, useEffect, useCallback } from "react";
import {
  faFilePdf,
  faExclamationCircle,
} from "@fortawesome/free-solid-svg-icons";
import { getMaker, logo } from "../../../components/category";
import { useRouter } from "next/router";
import IndexLayout from "../../../components/base_layout";
import Loading from "../../../components/Loading";
import Pagination from "react-js-pagination";
import Route from "../../../components/common/route";

export default function Category() {
  const router = useRouter();
  const code = router.query.code;
  const manufacturer = router.query.manufacturer;
  const [isShow, setIsShow] = useState(true);
  const [loadingShow, setLoadingShow] = useState(true);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [totalCount, setTotalCount] = useState(0);
  const [manufacturerGroup, setManufacturerGroup] = useState([]);
  const [data, setData] = useState("");
  const [categoryInfo, setCategoryInfo] = useState([]);
  const [noneSearchShow, setNoneSearchShow] = useState(false);
  const [searchShow, setSearchShow] = useState(false);
  const [btnActive, setBtnActive] = useState("square");

  //   useEffect(() => {
  //     getData();
  //   }, [page]);
  //   const getData = async () => {
  //     setLoadingShow(true);
  //     const axios = require("axios").default;
  //     if (manufacturer) {
  //       var URL = `${process.env.SEARCH_API_URL}/search/category?ca_id=${code}&page=${page}&offset=${perPage}&manufacturer=${manufacturer}`;
  //     } else {
  //       var URL = `${process.env.SEARCH_API_URL}/search/category?ca_id=${code}&page=${page}&offset=${perPage}`;
  //     }
  //     try {
  //       let res = await axios.get(URL);
  //       if (res.data.msg == "해당 카테고리 아이템이 없습니다.") {
  //         setLoadingShow(false);
  //         setNoneSearchShow(true);
  //         return;
  //       }
  //       if (res.data.data) {
  //         setSearchShow(true);
  //         setCategoryInfo(res.data.data.category_info.reverse());
  //         setManufacturerGroup(res.data.data.category_brand);
  //         setTotalCount(res.data.data.total_rows);
  //         setData(res.data.data.items);
  //         setLoadingShow(false);
  //       }
  //     } catch (e) {
  //       setLoadingShow(false);
  //     }
  //   };

  //   // manufacturer 리스트 전채 보여주고 닫는 함수
  //   const _showAlllist = () => {
  //     setIsShow(!isShow);
  //   };

  //   // 현재 페이지 나타내는 함수
  //   const handlePageChange = (page) => {
  //     window.scrollTo(0, 400);
  //     setPage(page);
  //   };

  //   const getBtnActive = (e) => {
  //     setBtnActive(e.target.value);
  //   };

  return (
    <IndexLayout>
      <Loading loadingShow={loadingShow} />
    </IndexLayout>
  );
}
