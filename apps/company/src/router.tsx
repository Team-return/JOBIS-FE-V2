import { createBrowserRouter, redirect } from "react-router-dom";
import { MainLayout } from "./layouts";
import {
  Application,
  applicationLoader,
  CompanyCreate,
  companyCreateLoader,
  CompanyDetail,
  companyDetailLoader,
  CompanyEdit,
  companyEditLoader,
  Login,
  loginLoader,
  RecruitmentChoose,
  recruitmentChooseLoader,
  RecruitmentCreate,
  RecruitmentEdit,
  recruitmentEditLoader,
  RecruitmentList,
  recruitmentListLoader,
  ServerCheck
} from "./pages";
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
            {
              path: "/",
              loader: recruitmentListLoader,
              element: <RecruitmentList />
            },
            {
              path: "/choose",
              loader: recruitmentChooseLoader,
              element: <RecruitmentChoose />
            },
            { path: "/write", element: <RecruitmentCreate key="regular" /> },
            {
              path: "/write/winter",
              element: <RecruitmentCreate key="winter" winterIntern />
            },
            {
              path: "/edit/:recruitmentId",
              loader: recruitmentEditLoader,
              element: <RecruitmentEdit />
            },
            {
              path: "/company/detail",
              loader: companyDetailLoader,
              element: <CompanyDetail />
            },
            {
              path: "/company/detail/edit",
              loader: companyEditLoader,
              element: <CompanyEdit />
            },
            {
              path: "/application",
              loader: applicationLoader,
              element: <Application />
            }
          ]
        },
        // 기업 등록을 마쳐야 토큰이 나오므로 로그인하지 않아도 열린다
        {
          path: "/company",
          loader: companyCreateLoader,
          element: <CompanyCreate />
        },
        { path: "/server-check", element: <ServerCheck /> }
      ]
    },
    { path: "/login", loader: loginLoader, element: <Login /> },
    ...legacyRoutes,
    { path: "*", loader: () => redirect("/") }
  ]);
