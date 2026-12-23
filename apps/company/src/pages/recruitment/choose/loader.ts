import { useRecruitmentExists } from "@jobis/api";
import { requireAuth } from "../../../utils";

export const recruitmentChooseLoader = () => {
  requireAuth();
  void useRecruitmentExists.prefetch();
  return null;
};
