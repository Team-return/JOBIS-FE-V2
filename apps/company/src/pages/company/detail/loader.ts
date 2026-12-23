import { useCompanyMy } from "@jobis/api";
import { requireAuth } from "../../../utils";

export const companyDetailLoader = () => {
  requireAuth();
  void useCompanyMy.prefetch();
  return null;
};
