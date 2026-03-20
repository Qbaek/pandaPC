import { authLogout } from "../../provider/auth";
import React, { useState, useEffect } from "react";

export default function RemoveCookie() {
  useEffect(() => {
    authLogout();
  }, []);
  return <></>;
}
