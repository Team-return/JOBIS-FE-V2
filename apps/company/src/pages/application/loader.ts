import { useCompanyApplications } from "@jobis/api";
import { requireAuth } from "../../utils";

export const applicationLoader = () => {
  requireAuth();
  void useCompanyApplications.prefetch();
  return null;
};
