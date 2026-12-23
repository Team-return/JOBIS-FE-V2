import {
  query,
  recruitmentsKeys,
  useCreateRecruitmentArea,
  useDeleteRecruitmentArea,
  useRecruitmentDetail,
  useUpdateRecruitment,
  useUpdateRecruitmentArea,
  type RecruitmentDetailResponse
} from "@jobis/api";
import { Container, Text, useToast } from "@jobis/design-system";
import { useState } from "react";
import { useLoaderData, useNavigate } from "react-router-dom";
import { usePreventUnload } from "../../../utils";
import {
  toAreaRequest,
  toRecruitmentFormValues,
  toRecruitmentRequest,
  type AreaValues,
  type RecruitmentFormValues
} from "../form";
import { RecruitmentForm } from "../RecruitmentForm";

const getAreaIds = (recruitment: RecruitmentDetailResponse) =>
  recruitment.areas.map(({ id }) => id);

const EditForm = ({
  recruitment
}: {
  recruitment: RecruitmentDetailResponse;
}) => {
  const recruitmentId = recruitment.recruitment_id;
  const navigate = useNavigate();
  const toast = useToast();
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [initialValues] = useState(() => toRecruitmentFormValues(recruitment));
  usePreventUnload(isDirty);

  const { refetch } = useRecruitmentDetail(recruitmentId);
  const { mutateAsync: updateRecruitment } =
    useUpdateRecruitment(recruitmentId);
  const { mutateAsync: createArea } = useCreateRecruitmentArea(recruitmentId);
  const { mutateAsync: updateArea } = useUpdateRecruitmentArea();
  const { mutateAsync: deleteArea } = useDeleteRecruitmentArea();

  const getSavedAreaIds = async () =>
    getAreaIds((await refetch({ throwOnError: true })).data ?? recruitment);

  const refreshSaved = () =>
    Promise.all([
      query.invalidate(recruitmentsKeys.recruitmentDetail(recruitmentId)),
      query.invalidate(recruitmentsKeys.myRecruitments())
    ]);

  const handleSubmit = async (
    values: RecruitmentFormValues,
    setAreaId: (area: AreaValues, id: number) => void
  ) => {
    let errorMessage = "수정에 실패하였습니다";
    setIsSaving(true);

    try {
      const savedIds = await getSavedAreaIds();
      const keptIds = values.areas.map(({ id }) => id);

      await updateRecruitment({
        ...toRecruitmentRequest(values),
        hire_convertible: recruitment.hire_convertible ?? undefined
      });

      errorMessage = "모집분야 수정에 실패하였습니다";
      for (const area of values.areas) {
        if (area.id === undefined || initialValues.areas.includes(area)) {
          continue;
        }
        await updateArea({ areaId: area.id, ...toAreaRequest(area) });
      }

      // 마지막 남은 모집분야는 지울 수 없으므로 추가를 먼저 한다
      errorMessage = "모집분야 추가에 실패하였습니다";
      let knownIds = savedIds;
      for (const area of values.areas) {
        if (area.id !== undefined) continue;
        await createArea(toAreaRequest(area));
        // 추가 API가 id를 주지 않는다. 뒤에서 실패해 다시 저장할 때 또 추가하지 않도록 id를 찾아 둔다
        const ids = await getSavedAreaIds();
        const newId = ids.find(id => !knownIds.includes(id));
        if (newId !== undefined) setAreaId(area, newId);
        knownIds = ids;
      }

      errorMessage = "모집분야 삭제에 실패하였습니다";
      for (const id of savedIds) {
        if (!keptIds.includes(id)) await deleteArea(id);
      }

      await refreshSaved();
      toast.success("수정이 완료되었습니다");
      navigate("/");
    } catch {
      toast.error(errorMessage);
      // 앞 단계는 저장됐을 수 있으므로 다시 들어왔을 때 옛 값을 보여 주지 않는다
      void refreshSaved();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <RecruitmentForm
      mode="edit"
      winterIntern={recruitment.winter_intern}
      initialValues={initialValues}
      savedStartDate={initialValues.startDate}
      isSubmitting={isSaving}
      onDirtyChange={setIsDirty}
      onCancel={() => navigate("/")}
      onSubmit={handleSubmit}
    />
  );
};

export const RecruitmentEdit = () => {
  const recruitmentId = useLoaderData() as number;
  const { data } = useRecruitmentDetail(recruitmentId);

  return data ? (
    <EditForm key={recruitmentId} recruitment={data} />
  ) : (
    <Container $maxWidth={1000} $padding={[64, 0, 160]}>
      <Text $size="body1" $align="center">
        모집의뢰서를 불러오지 못했습니다.
      </Text>
    </Container>
  );
};
