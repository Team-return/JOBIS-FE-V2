import { Footer, Header, useToast } from "@jobis/design-system";
import type { MouseEvent } from "react";
import { Outlet, ScrollRestoration, useMatch } from "react-router-dom";
import { isLoggedIn } from "../utils";

export const MainLayout = () => {
  const toast = useToast();
  const isRegisterPage = !!useMatch("/company");

  // 토큰은 기업 등록을 마쳐야 발급된다. 등록하던 중에 메뉴를 누르면 로그인 화면으로 튕겨
  // 입력한 내용이 사라지므로, 이동하지 않고 먼저 등록하라고 알린다
  const blockBeforeRegister = (e: MouseEvent<HTMLDivElement>) => {
    const isMenu = (e.target as Element).closest("svg, span");
    if (!isRegisterPage || !isMenu || isLoggedIn()) return;
    e.stopPropagation();
    toast.info("기업 정보를 먼저 등록해주세요.");
  };

  return (
    <div
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      {/* 화면을 옮기면 맨 위에서 시작하고, 뒤로 가면 보던 위치로 돌아간다 */}
      <ScrollRestoration />
      <div onClickCapture={blockBeforeRegister}>
        <Header type="company" />
      </div>
      {/* 창이 본문보다 좁으면 main이 본문 폭까지 넓어져 왼쪽이 잘리지 않고 가로 스크롤된다.
          grid라 페이지가 main 높이를 채워 회색 배경이 푸터까지 닿는다 */}
      <main
        style={{
          flex: 1,
          width: "100%",
          minWidth: "min-content",
          display: "grid"
        }}
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
