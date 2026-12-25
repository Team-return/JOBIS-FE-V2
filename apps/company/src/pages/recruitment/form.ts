import type {
  Code,
  CreateRecruitmentAreaRequest,
  InterviewType,
  RecruitmentDetailResponse,
  UpdateRecruitmentRequest
} from "@jobis/api";
import {
  formatMoney,
  getToday,
  isRealDate,
  parseMoney,
  REQUIRED_MESSAGE,
  type Validators
} from "../../utils";

export type CodeItem = Pick<Code, "code" | "keyword">;

export interface AreaValues {
  /** 서버에 저장된 모집분야에만 있다 */
  id?: number;
  // 공개 목록에 없는 직접 추가 코드도 이름을 보여 줘야 해서 코드와 이름을 같이 둔다
  jobs: CodeItem[];
  techs: CodeItem[];
  hiring: number;
  majorTask: string;
  preferentialTreatment: string;
}

export interface RecruitmentFormValues {
  isAlwaysOpen: boolean;
  startDate: string;
  endDate: string;
  areas: AreaValues[];
  licenses: string[];
  additionalQualifications: string;
  isFlexible: boolean;
  startTime: string;
  endTime: string;
  /** 유연근무제일 때 직접 적는 근무시간 */
  workingHours: string;
  trainPay: string;
  pay: string;
  benefits: string;
  /** 체험형에서는 묻지 않아 비워 둔다 */
  militarySupport?: boolean;
  hiringProgress: InterviewType[];
  documentText: string;
  documents: string[];
  etc: string;
  /** 채용형에서는 묻지 않아 비워 둔다 */
  integrationPlan?: boolean;
}

export const HIRING_PROGRESS_LABEL: Record<InterviewType, string> = {
  DOCUMENT: "서류전형",
  AI: "AI 면접",
  CODING_TEST: "코딩테스트",
  LIVE_CODING: "라이브코딩",
  TASK: "과제 제출",
  PERSONALITY: "인적성테스트",
  TECH_INTERVIEW: "기술면접",
  CULTURE_INTERVIEW: "컬쳐면접",
  FINAL_INTERVIEW: "임원면접"
};

export const DOCUMENT_OPTIONS = ["자기소개서", "이력서", "포트폴리오"];
// 직접입력 뒤에 이 순서로 이어 붙인다
const DOCUMENT_SAVE_ORDER = ["포트폴리오", "이력서", "자기소개서"];

/** 저장된 정규직 전환 급여는 "협의"처럼 글일 수도 있다 */
const isMoney = (value: string) => /^[\d,.]+$/.test(value);

const MAX_TRAIN_PAY = 100_000_000;
const MAX_DOCUMENT_LENGTH = 100;
const MAX_LICENSE_LENGTH = 200;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const WORKING_HOURS_REGEX =
  /^((?:[01]\d|2[0-3]):[0-5]\d)(?::\d{2})? ~ ((?:[01]\d|2[0-3]):[0-5]\d)(?::\d{2})?$/;

export const getInitialRecruitment = (
  winterIntern: boolean
): RecruitmentFormValues => ({
  isAlwaysOpen: false,
  startDate: getToday(),
  endDate: "",
  areas: [],
  licenses: [],
  additionalQualifications: "",
  isFlexible: false,
  startTime: "",
  endTime: "",
  workingHours: "",
  trainPay: "",
  pay: "",
  benefits: "",
  militarySupport: winterIntern ? undefined : false,
  hiringProgress: [],
  documentText: "",
  documents: DOCUMENT_OPTIONS,
  etc: "",
  integrationPlan: winterIntern ? false : undefined
});

export const toRecruitmentFormValues = (
  recruitment: RecruitmentDetailResponse
): RecruitmentFormValues => {
  const fixedHours = recruitment.flexible_working
    ? null
    : WORKING_HOURS_REGEX.exec(recruitment.working_hours);
  const documents = (recruitment.submit_document ?? "")
    .split(", ")
    .filter(Boolean);
  const pay = recruitment.pay ?? "";

  return {
    isAlwaysOpen: !recruitment.start_date && !recruitment.end_date,
    startDate: recruitment.start_date ?? "",
    endDate: recruitment.end_date ?? "",
    areas: recruitment.areas.map(area => ({
      id: area.id,
      jobs: area.job.map(({ id, name }) => ({ code: id, keyword: name })),
      techs: area.tech.map(({ id, name }) => ({ code: id, keyword: name })),
      hiring: area.hiring,
      majorTask: area.major_task,
      preferentialTreatment: area.preferential_treatment ?? ""
    })),
    licenses: recruitment.required_licenses ?? [],
    additionalQualifications: recruitment.additional_qualifications ?? "",
    // 서버가 등록할 때 유연근무제 여부를 저장하지 않아, 시간 형식이 아니면 유연근무제로 본다
    isFlexible: !fixedHours,
    startTime: fixedHours?.[1] ?? "",
    endTime: fixedHours?.[2] ?? "",
    workingHours: fixedHours ? "" : recruitment.working_hours,
    trainPay: formatMoney(String(recruitment.train_pay)),
    // "협의"처럼 글로 저장된 값은 그대로 둔다
    pay: isMoney(pay) ? formatMoney(pay) : pay,
    benefits: recruitment.benefits ?? "",
    militarySupport:
      recruitment.military_support ??
      (recruitment.winter_intern ? undefined : false),
    hiringProgress: recruitment.hiring_progress,
    documentText: documents
      .filter(document => !DOCUMENT_OPTIONS.includes(document))
      .join(", "),
    documents: DOCUMENT_OPTIONS.filter(document =>
      documents.includes(document)
    ),
    etc: recruitment.etc ?? "",
    integrationPlan:
      recruitment.integration_plan ??
      (recruitment.winter_intern ? false : undefined)
  };
};

const getSubmitDocument = ({
  documentText,
  documents
}: RecruitmentFormValues) =>
  [
    documentText.trim(),
    ...DOCUMENT_SAVE_ORDER.filter(document => documents.includes(document))
  ]
    .filter(Boolean)
    .join(", ");

const validateTime = (value: string, { isFlexible }: RecruitmentFormValues) => {
  if (isFlexible) return "";
  if (!value) return REQUIRED_MESSAGE;
  return TIME_REGEX.test(value)
    ? ""
    : "유효한 시간 형식이 아닙니다. (ex: hh:mm)";
};

const validateDate = (value: string) => {
  if (!value) return REQUIRED_MESSAGE;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return "유효한 날짜 형식이 아닙니다. (ex: yyyy-mm-dd)";
  }
  return isRealDate(value) ? "" : "존재하지 않는 날짜입니다.";
};

/** savedStartDate: 이미 진행 중인 모집은 지난 시작일을 그대로 둘 수 있다 */
export const getRecruitmentValidators = (
  savedStartDate?: string | null
): Validators<RecruitmentFormValues> => ({
  startDate: (value, { isAlwaysOpen }) => {
    if (isAlwaysOpen) return "";
    const message = validateDate(value);
    if (message || value === savedStartDate) return message;
    // yyyy-mm-dd는 글자 순서가 날짜 순서와 같아 문자열로 비교한다
    return value >= getToday() ? "" : "오늘 이후 날짜를 입력해주세요.";
  },
  endDate: (value, { isAlwaysOpen, startDate }) => {
    if (isAlwaysOpen) return "";
    const message = validateDate(value);
    if (message) return message;
    if (value < getToday()) return "오늘 이후 날짜를 입력해주세요.";
    return value >= startDate ? "" : "모집 시작일 이후 날짜를 입력해주세요.";
  },
  areas: value => (value.length > 0 ? "" : "모집분야를 입력해주세요."),
  licenses: value =>
    value.join(",").length > MAX_LICENSE_LENGTH
      ? "국가자격증이 너무 많습니다. 몇 개를 지워주세요."
      : "",
  startTime: validateTime,
  endTime: validateTime,
  workingHours: (value, { isFlexible }) =>
    isFlexible && !value.trim() ? REQUIRED_MESSAGE : "",
  trainPay: value => {
    if (!value) return REQUIRED_MESSAGE;
    return parseMoney(value) > MAX_TRAIN_PAY
      ? "1억 원 이하로 입력해주세요."
      : "";
  },
  hiringProgress: value => (value.length > 0 ? "" : "채용절차를 입력해주세요."),
  documentText: (_, values) => {
    const submitDocument = getSubmitDocument(values);
    if (!submitDocument) return REQUIRED_MESSAGE;
    return submitDocument.length > MAX_DOCUMENT_LENGTH
      ? `체크한 서류까지 합쳐 ${MAX_DOCUMENT_LENGTH}자 이하로 입력해주세요.`
      : "";
  }
});

// 비운 값을 보내지 않으면 서버가 null로 바꾼다. 수정할 때도 모든 항목을 다시 보내야 한다
export const toRecruitmentRequest = (
  values: RecruitmentFormValues
): UpdateRecruitmentRequest => ({
  required_licenses: values.licenses,
  additional_qualifications:
    values.additionalQualifications.trim() || undefined,
  working_hours: values.isFlexible
    ? values.workingHours.trim()
    : `${values.startTime} ~ ${values.endTime}`,
  flexible_working: values.isFlexible,
  train_pay: parseMoney(values.trainPay),
  pay:
    (isMoney(values.pay) ? values.pay.replace(/,/g, "") : values.pay.trim()) ||
    undefined,
  benefits: values.benefits.trim() || undefined,
  military_support: values.militarySupport,
  hiring_progress: values.hiringProgress,
  submit_document: getSubmitDocument(values),
  start_date: values.isAlwaysOpen ? undefined : values.startDate,
  end_date: values.isAlwaysOpen ? undefined : values.endDate,
  etc: values.etc.trim() || undefined,
  integration_plan: values.integrationPlan
});

export const toAreaRequest = (
  area: AreaValues
): CreateRecruitmentAreaRequest => ({
  job_codes: area.jobs.map(({ code }) => code),
  tech_codes: area.techs.map(({ code }) => code),
  hiring: area.hiring,
  major_task: area.majorTask.trim(),
  preferential_treatment: area.preferentialTreatment.trim() || undefined
});

const sortCodes = (codes: number[]) => [...codes].sort((a, b) => a - b).join();

/** 서버에 저장된 모집분야가 폼에 적은 것과 같은 내용인지 본다 */
export const isSameArea = (
  saved: RecruitmentDetailResponse["areas"][number],
  area: AreaValues
) => {
  const request = toAreaRequest(area);

  return (
    sortCodes(saved.job.map(({ id }) => id)) === sortCodes(request.job_codes) &&
    sortCodes(saved.tech.map(({ id }) => id)) ===
      sortCodes(request.tech_codes ?? []) &&
    saved.hiring === request.hiring &&
    saved.major_task === request.major_task &&
    (saved.preferential_treatment || undefined) ===
      request.preferential_treatment
  );
};
