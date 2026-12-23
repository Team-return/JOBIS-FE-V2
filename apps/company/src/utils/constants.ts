export const BUSINESS_NUMBER_REGEX = /^\d{3}-\d{2}-\d{5}$/;
export const PHONE_REGEX = /^\d{2,3}-\d{3,4}-\d{4}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const REQUIRED_MESSAGE = "필수 입력 항목입니다.";

/** 서버가 받는 확장자(FileType)와 맞춘다 */
export const FILE_ACCEPT = {
  LOGO_IMAGE: ".jpg,.png,.svg",
  EXTENSION_FILE:
    ".pdf,.ppt,.pptx,.hwp,.hwpx,.doc,.docx,.jpg,.png,.zip,.txt,.mp4"
} as const;
