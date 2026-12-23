import { useMyRecruitments } from "@jobis/api";
import { requireAuth } from "../../../utils";

export const recruitmentListLoader = () => {
  requireAuth();
  void useMyRecruitments.prefetch();
  return null;
};
