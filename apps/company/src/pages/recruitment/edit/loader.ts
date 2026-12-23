import { useRecruitmentDetail } from "@jobis/api";
import { redirect, type LoaderFunctionArgs } from "react-router-dom";
import { requireAuth } from "../../../utils";

/** 저장된 값으로 폼을 채워야 하므로 모집의뢰서를 받은 뒤에 연다 */
export const recruitmentEditLoader = async ({ params }: LoaderFunctionArgs) => {
  requireAuth();
  const recruitmentId = Number(params.recruitmentId);
  if (!Number.isInteger(recruitmentId) || recruitmentId <= 0) {
    return redirect("/");
  }
  await useRecruitmentDetail.prefetch(recruitmentId);
  return recruitmentId;
};
