import { query, recruitmentsKeys, useCreateRecruitment } from "@jobis/api";
import { useToast } from "@jobis/design-system";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePreventUnload } from "../../../utils";
import {
  getInitialRecruitment,
  toAreaRequest,
  toRecruitmentRequest
} from "../form";
import { RecruitmentForm } from "../RecruitmentForm";

const ERROR_MESSAGE: Record<number, string> = {
  400: "입력되지 않은 필드가 있습니다.",
  409: "모집의뢰서가 이미 존재합니다."
};

export const RecruitmentCreate = ({
  winterIntern = false
}: {
  winterIntern?: boolean;
}) => {
  const navigate = useNavigate();
  const toast = useToast();
  const [isDirty, setIsDirty] = useState(false);
  const [initialValues] = useState(() => getInitialRecruitment(winterIntern));
  usePreventUnload(isDirty);

  const { mutate: createRecruitment, isPending } = useCreateRecruitment({
    onSuccess: async () => {
      await Promise.all([
        query.invalidate(recruitmentsKeys.myRecruitments()),
        query.invalidate(recruitmentsKeys.recruitmentExists())
      ]);
      toast.success("모집의뢰서 작성에 성공하였습니다");
      navigate("/");
    },
    onError: status =>
      toast.error(ERROR_MESSAGE[status] ?? "모집의뢰서 작성에 실패하였습니다")
  });

  return (
    <RecruitmentForm
      mode="create"
      winterIntern={winterIntern}
      initialValues={initialValues}
      isSubmitting={isPending}
      onDirtyChange={setIsDirty}
      onCancel={() => navigate("/")}
      onSubmit={values =>
        createRecruitment({
          ...toRecruitmentRequest(values),
          areas: values.areas.map(toAreaRequest),
          winter_intern: winterIntern,
          // 화면에서 묻지 않지만 서버가 받는 값이라 v1과 같게 보낸다
          personal_contact: false,
          hire_convertible: false
        })
      }
    />
  );
};
