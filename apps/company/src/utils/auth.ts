import { getCookie } from "@jobis/api";
import { redirect } from "react-router-dom";

/** access_token이 만료돼 사라져도 refresh_token이 있으면 API 호출 때 다시 발급되므로 로그인 상태로 본다 */
export const isLoggedIn = () =>
  !!getCookie("access_token") || !!getCookie("refresh_token");

/** 로그인이 필요한 화면의 loader. 토큰이 없으면 로그인 화면으로 보낸다 */
export const requireAuth = () => {
  if (!isLoggedIn()) throw redirect("/login");
  return null;
};
