import {
  Box,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
} from "@chakra-ui/react";

import React, { useState, useEffect } from "react";
const axios = require("axios").default;

export function FaQBoard() {
  const [faqData, setFaqData] = useState([]);

  useEffect(() => {
    getFaq();
  }, []);

  // FAQ 데이터 불러오기
  const getFaq = async () => {
    const URL = process.env.MASTER_URL + "/api/v2/board?type=faq";
    const res = await axios.get(URL);
    const array = Object.values(res.data.data);
    setFaqData(array.slice(0, -1));
  };

  return (
    <Box className="service_faq_body">
      <Accordion defaultIndex={[0]} allowMultiple w="100%">
        {faqData.length > 0
          ? faqData.map((e) => (
              <AccordionItem>
                <h2 className="service_faq_q">
                  <AccordionButton>
                    <Box
                      dangerouslySetInnerHTML={{
                        __html: e.fa_subject,
                      }}
                    />
                    <AccordionIcon />
                  </AccordionButton>
                </h2>
                <h2 className="service_faq_a">
                  <AccordionPanel pb={20}>
                    <Box
                      dangerouslySetInnerHTML={{
                        __html: e.fa_content,
                      }}
                      className="service_faq_answer"
                    />
                  </AccordionPanel>
                </h2>
              </AccordionItem>
            ))
          : ""}
      </Accordion>
    </Box>
  );
}
