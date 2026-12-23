import { setToken, useCreateCompany } from "@jobis/api";
import { useToast } from "@jobis/design-system";
import { useState } from "react";
import { useLoaderData, useNavigate } from "react-router-dom";
import { onlyDigits, usePreventUnload } from "../../../utils";
import { CompanyForm } from "../CompanyForm";
import {
  INITIAL_COMPANY_FORM,
  toCompanyRequest,
  type CompanyFormValues
} from "../form";
import type { CompanyCreateParams } from "./loader";

const ERROR_MESSAGE: Record<number, string> = {
  404: "기업이 존재하지 않습니다.",
  409: "이미 존재하는 기업입니다."
};

export const CompanyCreate = () => {
  const { name, businessNumber } = useLoaderData() as CompanyCreateParams;
  const navigate = useNavigate();
  const toast = useToast();
  const [isDirty, setIsDirty] = useState(false);
  usePreventUnload(isDirty);

  const { mutate: createCompany, isPending } = useCreateCompany({
    onSuccess: data => {
      setToken(data);
      toast.success("가입에 성공하였습니다");
      navigate("/");
    },
    onError: status =>
      toast.error(ERROR_MESSAGE[status] ?? "가입에 실패하였습니다")
  });

  const handleSubmit = (values: CompanyFormValues) =>
    createCompany({
      ...toCompanyRequest(values),
      name,
      business_number: onlyDigits(businessNumber),
      representative_name: values.representativeName.trim(),
      founded_at: values.foundedAt,
      business_area_code: Number(values.businessArea)
    });

  return (
    <CompanyForm
      // 다른 기업으로 다시 들어오면 앞서 적던 내용을 이어받지 않는다
      key={businessNumber}
      mode="create"
      initialValues={{ ...INITIAL_COMPANY_FORM, name, businessNumber }}
      isSubmitting={isPending}
      onDirtyChange={setIsDirty}
      onCancel={() => navigate("/login")}
      onSubmit={handleSubmit}
    />
  );
};
