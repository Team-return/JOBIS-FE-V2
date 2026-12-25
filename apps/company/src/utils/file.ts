const ABSOLUTE_URL = /^https?:\/\//i;
const UPLOAD_UUID_PREFIX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i;

/** 업로드 API가 돌려준 상대 경로 앞에 FILE_URL을 붙여 열 수 있는 주소로 만든다 */
export const toFileUrl = (url: string): string =>
  ABSOLUTE_URL.test(url) ? url : `${import.meta.env.FILE_URL}/${url}`;

/**
 * 학생이 `github.com/abc`처럼 스킴 없이 적은 링크는 그대로 열면 현재 사이트 기준 상대 경로가 되므로 https://를 붙인다.
 * `javascript:` 같은 스킴은 열지 않도록 http(s)가 아니면 null을 돌려준다
 */
export const toExternalUrl = (url: string): string | null => {
  const trimmed = url.trim();
  if (!trimmed) return null;

  // `notion.so/page?redirect=https://...`처럼 주소 중간의 ://는 스킴이 아니므로 맨 앞에서만 찾는다
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  // `mailto:` 같은 다른 스킴에 https://를 붙이면 엉뚱한 주소가 되므로 막는다 (`localhost:3000` 같은 호스트:포트는 제외)
  const hasOtherScheme =
    !hasScheme &&
    /^[a-z][a-z0-9+.-]*:/i.test(trimmed) &&
    !/^[^/?#:]+:\d+(?:[/?#]|$)/.test(trimmed);
  if (hasOtherScheme) return null;

  const withScheme = hasScheme
    ? trimmed
    : `https://${trimmed.replace(/^\/+/, "")}`;

  try {
    const parsed = new URL(withScheme);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.href
      : null;
  } catch {
    return null;
  }
};

/** 저장된 경로에서 업로드할 때 붙은 uuid 접두사를 떼어 원래 파일명만 돌려준다 */
export const getUploadedFileName = (url: string): string => {
  let path = url.split("?")[0];

  try {
    path = decodeURIComponent(path);
  } catch {
    // 인코딩이 깨진 경로는 원본을 그대로 쓴다
  }

  const fileName = path.split("/").pop() || url;
  return fileName.replace(UPLOAD_UUID_PREFIX, "") || fileName;
};
