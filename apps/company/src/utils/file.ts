const ABSOLUTE_URL = /^https?:\/\//i;
const UPLOAD_UUID_PREFIX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i;

/** 업로드 API가 돌려준 상대 경로 앞에 FILE_URL을 붙여 열 수 있는 주소로 만든다 */
export const toFileUrl = (url: string): string =>
  ABSOLUTE_URL.test(url) ? url : `${import.meta.env.FILE_URL}/${url}`;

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
