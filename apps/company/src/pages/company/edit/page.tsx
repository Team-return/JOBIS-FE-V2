import {
  companiesKeys,
  query,
  useCompanyMy,
  useUpdateCompany,
  type CompanyMyResponse
} from "@jobis/api";
import { Container, Text, useToast } from "@jobis/design-system";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePreventUnload } from "../../../utils";
import { CompanyForm } from "../CompanyForm";
import { toCompanyFormValues, toCompanyRequest } from "../form";

const EditForm = ({ company }: { company: CompanyMyResponse }) => {
  const navigate = useNavigate();
  const toast = useToast();
  const [isDirty, setIsDirty] = useState(false);
  usePreventUnload(isDirty);

  const { mutate: updateCompany, isPending } = useUpdateCompany(
    company.company_id,
    {
      onSuccess: async () => {
        await query.invalidate(companiesKeys.companyMy());
        toast.success("기업 정보 수정이 완료 되었습니다.");
        navigate("/company/detail");
      },
      onError: () => toast.error("기업 정보 수정에 실패하였습니다.")
    }
  );

  return (
    <CompanyForm
      mode="edit"
      initialValues={toCompanyFormValues(company)}
      isSubmitting={isPending}
      onDirtyChange={setIsDirty}
      onCancel={() => navigate("/company/detail")}
      onSubmit={values => updateCompany(toCompanyRequest(values))}
    />
  );
};

export const CompanyEdit = () => {
  const { data } = useCompanyMy();

  return data ? (
    // 다른 탭에서 다른 기업으로 로그인하면 앞 기업의 입력값을 이어받지 않는다
    <EditForm key={data.company_id} company={data} />
  ) : (
    <Container $maxWidth={1000} $padding={[64, 0, 160]}>
      <Text $size="body1" $align="center">
        기업 정보를 불러오지 못했습니다.
      </Text>
    </Container>
  );
};
