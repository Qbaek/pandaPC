import { Box } from "@chakra-ui/react";
import Link from "next/link";
import { useRouter } from "next/router";
import styles from "../../styles/modules/quoteTabs.module.css";

export default function QuoteTabs({ title, children }) {
  const router = useRouter();
  const currentPath = router.pathname;

  return (
    <Box className={styles.quote}>
      {/* <Box className="quote_menu"> */}
      <Box className="quote_menu_seller">
        <Box>
          <Box className={currentPath === "/seller/dashboard" ? "active" : ""}>
            <Link href="/seller/dashboard">대시보드</Link>
          </Box>
          <Box
            className={
              currentPath === "/seller/inventory_upload" ? "active" : ""
            }
          >
            <Link href="/seller/inventory_upload">재고등록</Link>
          </Box>
          <Box
            className={
              currentPath === "/seller/inventory_data_admin" ? "active" : ""
            }
          >
            <Link href="/seller/inventory_data_admin">재고현황</Link>
          </Box>
        </Box>
      </Box>
      <Box className="quote_tit_area">
        <h1 className="quotes_title">
          <span></span>
          {title}
        </h1>
      </Box>
      {children}
    </Box>
  );
}
