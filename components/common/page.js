import Pagination from "react-js-pagination";
import {
  Box,
} from "@chakra-ui/react";
import React, { useState } from "react";

export default function Page({page, total, perPage, handlePageChange}){

  


 
  
  return(
    <Box marginBottom='20px' >
      <Pagination  activePage={page} itemsCountPerPage={perPage} totalItemsCount={total} pageRangeDisplayed={5} prevPageText={"‹"} nextPageText={"›"} onChange={handlePageChange} />
    </Box >
  )
}