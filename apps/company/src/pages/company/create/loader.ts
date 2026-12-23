import { redirect, type LoaderFunctionArgs } from "react-router-dom";
import { BUSINESS_NUMBER_REGEX } from "../../../utils";

export interface CompanyCreateParams {
  name: string;
  businessNumber: string;
}

/** 사업자 인증을 거쳐 기업명과 사업자번호를 받아 온 경우에만 연다 */
export const companyCreateLoader = ({
  request
}: LoaderFunctionArgs): CompanyCreateParams => {
  const search = new URL(request.url).searchParams;
  const name = search.get("name") ?? "";
  const businessNumber = search.get("business-number") ?? "";

  if (!name || !BUSINESS_NUMBER_REGEX.test(businessNumber)) {
    throw redirect("/login");
  }

  return { name, businessNumber };
};
