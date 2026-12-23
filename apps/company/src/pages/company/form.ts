import type { CompanyMyResponse } from "@jobis/api";
import {
  EMAIL_REGEX,
  formatBusinessNumber,
  formatMoney,
  formatPhone,
  isRealDate,
  onlyDigits,
  parseMoney,
  PHONE_REGEX,
  REQUIRED_MESSAGE,
  type Validators
} from "../../utils";

export interface CompanyFormValues {
  name: string;
  businessNumber: string;
  representativePhone: string;
  representativeName: string;
  foundedAt: string;
  address: string;
  zipCode: string;
  addressDetail: string;
  headquarter: boolean;
  take: string;
  workerNumber: string;
  businessArea: string;
  managerName: string;
  managerPhone: string;
  email: string;
  serviceName: string;
  introduce: string;
  logoUrls: string[];
  registrationUrls: string[];
  attachmentUrls: string[];
}

export const INITIAL_COMPANY_FORM: CompanyFormValues = {
  name: "",
  businessNumber: "",
  representativePhone: "",
  representativeName: "",
  foundedAt: "",
  address: "",
  zipCode: "",
  addressDetail: "",
  headquarter: false,
  take: "",
  workerNumber: "",
  businessArea: "",
  managerName: "",
  managerPhone: "",
  email: "",
  serviceName: "",
  introduce: "",
  logoUrls: [],
  registrationUrls: [],
  attachmentUrls: []
};

export const INTRODUCE_MAX_LENGTH = 1000;

// 서버가 첨부파일 경로를 모두 이어 한 칸에 저장한다
const MAX_ATTACHMENT_LENGTH = 1000;

const required = (value: string) => (value.trim() ? "" : REQUIRED_MESSAGE);

const phone = (value: string) =>
  required(value) ||
  (PHONE_REGEX.test(value) ? "" : "유효한 전화번호 형식이 아닙니다.");

const commonValidators: Validators<CompanyFormValues> = {
  representativePhone: phone,
  // 학교에서 대신 등록한 기업은 우편번호가 "N/A"로 들어 있어 서버가 거절한다
  address: (value, { zipCode }) =>
    required(value) ||
    (zipCode.length === 5 ? "" : "주소를 다시 검색해주세요."),
  addressDetail: required,
  take: value =>
    required(value) ||
    (Number.isNaN(parseMoney(value)) ? "숫자만 입력해주세요." : ""),
  workerNumber: required,
  managerName: required,
  managerPhone: phone,
  email: value =>
    required(value) ||
    (EMAIL_REGEX.test(value.trim()) ? "" : "유효한 이메일 형식이 아닙니다."),
  serviceName: required,
  introduce: required,
  attachmentUrls: urls =>
    urls.join(",").length > MAX_ATTACHMENT_LENGTH
      ? "첨부파일이 너무 많습니다. 몇 개를 지워주세요."
      : ""
};

export const companyValidators: Record<
  "create" | "edit",
  Validators<CompanyFormValues>
> = {
  create: {
    ...commonValidators,
    representativeName: required,
    foundedAt: value =>
      required(value) ||
      (isRealDate(value) ? "" : "유효한 날짜 형식이 아닙니다."),
    businessArea: value => (value ? "" : "필수 선택 항목입니다.")
  },
  edit: {
    ...commonValidators,
    // 등록할 때와 달리 수정 API는 로고가 비어 있으면 거절한다
    logoUrls: urls => (urls.length > 0 ? "" : "회사로고를 등록해주세요.")
  }
};

/** 등록과 수정이 함께 쓰는 요청 값 */
export const toCompanyRequest = (values: CompanyFormValues) => ({
  representative_phone_no: onlyDigits(values.representativePhone),
  main_address: values.address,
  main_zip_code: values.zipCode,
  main_address_detail: values.addressDetail.trim(),
  headquarter: values.headquarter,
  take: parseMoney(values.take),
  worker_number: Number(values.workerNumber),
  manager_name: values.managerName.trim(),
  manager_phone_no: onlyDigits(values.managerPhone),
  email: values.email.trim(),
  service_name: values.serviceName.trim(),
  company_introduce: values.introduce.trim(),
  company_profile_url: values.logoUrls[0],
  biz_registration_url: values.registrationUrls[0],
  // 빼고 보내면 저장된 첨부파일이 지워지므로 그대로인 값도 다시 보낸다
  attachment_urls: values.attachmentUrls
});

const toList = (url: string | null | undefined) => (url ? [url] : []);

export const toCompanyFormValues = (
  company: CompanyMyResponse
): CompanyFormValues => ({
  name: company.name,
  businessNumber: formatBusinessNumber(company.biz_no),
  representativePhone: formatPhone(company.representative_phone_no ?? ""),
  representativeName: company.representative ?? "",
  foundedAt: company.founded_at ?? "",
  address: company.main_address ?? "",
  zipCode: company.main_zip_code ?? "",
  addressDetail: company.main_address_detail ?? "",
  headquarter: company.headquarter ?? false,
  take: formatMoney(String(company.take ?? "")),
  workerNumber: String(company.workers_count ?? ""),
  businessArea: company.business_area ?? "",
  managerName: company.manager_name ?? "",
  managerPhone: formatPhone(company.manager_phone_no ?? ""),
  email: company.email ?? "",
  serviceName: company.service_name ?? "",
  introduce: company.company_introduce ?? "",
  logoUrls: toList(company.company_logo_url),
  registrationUrls: toList(company.biz_registration_url),
  attachmentUrls: company.attachment_urls ?? []
});
