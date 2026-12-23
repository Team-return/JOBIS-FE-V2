import { createBrowserRouter, redirect } from "react-router-dom";
import { MainLayout } from "./layouts";
import { Login, loginLoader, ServerCheck } from "./pages";
import { legacyRoutes, requireAuth } from "./utils";

export const router: ReturnType<typeof createBrowserRouter> =
  createBrowserRouter([
    {
      element: <MainLayout />,
      children: [
        {
          loader: requireAuth,
          // 자식 화면끼리 이동할 때도 로그인이 만료됐는지 다시 확인한다
          shouldRevalidate: () => true,
          children: [
            { path: "/", element: <div>모집의뢰서 목록</div> },
            { path: "/choose", element: <div>실습 종류 선택</div> },
            { path: "/write", element: <div>모집의뢰서 작성</div> },
            {
              path: "/write/winter",
              element: <div>동계 체험 모집의뢰서 작성</div>
            },
            {
              path: "/edit/:recruitmentId",
              element: <div>모집의뢰서 수정</div>
            },
            { path: "/company/detail", element: <div>내 기업정보</div> },
            { path: "/company/detail/edit", element: <div>기업정보 수정</div> },
            { path: "/application", element: <div>지원자</div> }
          ]
        },
        // 기업 등록을 마쳐야 토큰이 나오므로 로그인하지 않아도 열린다
        { path: "/company", element: <div>기업정보 등록</div> },
        { path: "/server-check", element: <ServerCheck /> }
      ]
    },
    { path: "/login", loader: loginLoader, element: <Login /> },
    ...legacyRoutes,
    { path: "*", loader: () => redirect("/") }
  ]);
