// contexts/UserContext.js
import { createContext, useContext } from "react";

export const QuoteContext = createContext(null); // ✅ 기본값은 null

// 어디서든 user 정보를 꺼낼 수 있게 해주는 Hook
export const useQuoteCnt = () => useContext(QuoteContext);
