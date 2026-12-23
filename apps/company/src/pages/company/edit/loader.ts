import { useCompanyMy } from "@jobis/api";
import { requireAuth } from "../../../utils";

/** 저장된 값으로 폼을 채워야 하므로 기업 정보를 받은 뒤에 연다 */
export const companyEditLoader = async () => {
  requireAuth();
  await useCompanyMy.prefetch();
  return null;
};
