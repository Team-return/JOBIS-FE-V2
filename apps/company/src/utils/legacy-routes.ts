import {
  redirect,
  type LoaderFunctionArgs,
  type RouteObject
} from "react-router-dom";

const getSearch = (request: Request) => new URL(request.url).searchParams;

/** 이전 기업 페이지(JOBIS-FE) 주소로 저장해 둔 즐겨찾기와 안내 링크를 새 주소로 잇는다 */
export const legacyRoutes: RouteObject[] = [
  { path: "/my", loader: () => redirect("/") },
  { path: "/serverCheck", loader: () => redirect("/server-check") },
  { path: "/recruitments/chose", loader: () => redirect("/choose") },
  {
    path: "/recruitments",
    loader: ({ request }: LoaderFunctionArgs) =>
      redirect(getSearch(request).get("winter") ? "/write/winter" : "/write")
  },
  {
    path: "/recruitments/:recruitmentId",
    loader: ({ params }: LoaderFunctionArgs) =>
      redirect(`/edit/${params.recruitmentId}`)
  },
  {
    path: "/registration",
    loader: ({ request }: LoaderFunctionArgs) => {
      const search = getSearch(request);
      return redirect(
        search.get("type") === "edit"
          ? "/company/detail/edit"
          : `/company?${search}`
      );
    }
  }
];
