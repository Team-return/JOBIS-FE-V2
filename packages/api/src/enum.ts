export type InterviewType =
  | "CULTURE_INTERVIEW"
  | "DOCUMENT"
  | "TASK"
  | "LIVE_CODING"
  | "TECH_INTERVIEW"
  | "FINAL_INTERVIEW"
  | "PERSONALITY"
  | "AI"
  | "CODING_TEST";

export type CompanyType = "LEAD" | "PARTICIPATING" | "MANUAL_ADD";

export type FileType = "LOGO_IMAGE" | "EXTENSION_FILE";

export type JobType =
  | "WEB"
  | "APP"
  | "GAME"
  | "EMBEDDED"
  | "SECURITY"
  | "AI"
  | "ASD"
  | "ETC";

export type RecruitmentStatus =
  | "REQUESTED"
  | "READY"
  | "RECRUITING"
  | "DONE"
  | "MANUAL_ADD"
  | "WIN_INTERN";

export type StudentRecruitmentStatus = "REQUESTED" | "RECRUITING" | "DONE";

export type UnapplicableReason =
  | "ALREADY_APPLIED"
  | "NOT_RECRUITING"
  | "HAS_ACTIVE_APPLICATION"
  | "GRADE_NOT_ELIGIBLE";

// 모집의뢰서 목록 정렬. 기업 목록(ListSortType)과 달리 설립일 대신 공고 마감일로 정렬한다
export type RecruitmentSortType =
  | "TAKE"
  | "WORKERS_COUNT_DESC"
  | "WORKERS_COUNT_ASC"
  | "DEADLINE_DESC"
  | "DEADLINE_ASC";

export type ApplicationStatus =
  | "REQUESTED"
  | "APPROVED"
  | "SEND"
  | "FAILED"
  | "PASS"
  | "REJECTED"
  | "FIELD_TRAIN"
  | "ACCEPTANCE"
  | "DOC_FAILED"
  | "PROCESSING";

export type Gender = "MAN" | "WOMAN";

export type Department =
  | "SOFTWARE_DEVELOP"
  | "EMBEDDED_SOFTWARE"
  | "INFORMATION_SECURITY"
  | "AI_SOFTWARE"
  | "COMMON";

export type AttachmentType = "FILE" | "URL";

export type Field = "ALL" | "SERVER" | "WEB" | "ANDROID" | "IOS";

export type Authority = "USER" | "TEACHER" | "COMPANY" | "DEVELOPER";

export type PlatformType = "WEB" | "ANDROID" | "IOS";

export type BannerType =
  | "RECRUITMENT"
  | "BOOKMARK"
  | "NONE"
  | "COMPANY"
  | "EMPLOYMENT";

export type NotificationTopic =
  | "APPLICATION"
  | "RECRUITMENT"
  | "NOTICE"
  | "WINTER_INTERN"
  | "INTERVIEW";

export type InterviewMethod = "INDIVIDUAL" | "GROUP" | "OTHER";

export type InterviewLocation = "DAEJEON" | "SEOUL" | "GYEONGGI" | "OTHER";

export type ListSortType =
  | "WORKERS_COUNT_ASC"
  | "WORKERS_COUNT_DESC"
  | "FOUNDED_AT_ASC"
  | "FOUNDED_AT_DESC"
  | "TAKE";
