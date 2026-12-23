import { useUploadFiles, type FileUploadType } from "@jobis/api";
import {
  FileDownload,
  FileUpload,
  Flex,
  Text,
  useToast
} from "@jobis/design-system";
import { useRef, type ChangeEvent } from "react";
import { FILE_ACCEPT, getUploadedFileName, toFileUrl } from "../utils";
import { FORM_FIELD_WIDTH } from "./FormLayout";

// 첨부 목록은 쉼표로 이어 저장되고, 업로드 주소는 파일명을 인코딩하지 않은 채로 온다
const UNSUPPORTED_NAME = /[,#%?]/;

interface FileFieldProps {
  label: string;
  type?: FileUploadType;
  urls: string[];
  /** 여러 개를 받으면 고른 파일을 뒤에 더하고, 하나만 받으면 바꾼다 */
  multiple?: boolean;
  /** 바꿀 수 없는 파일은 내려받기만 하게 한다 */
  readOnly?: boolean;
  /** 올리는 중에 저장하면 그 파일이 빠지므로 폼에 알린다 */
  onUploadingChange?: (isUploading: boolean) => void;
  onChange: (update: (prev: string[]) => string[]) => void;
}

export const FileField = ({
  label,
  type = "EXTENSION_FILE",
  urls,
  multiple = false,
  readOnly = false,
  onUploadingChange,
  onChange
}: FileFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const { mutate: uploadFiles, isPending } = useUploadFiles(type, {
    onSuccess: uploaded =>
      onChange(prev => (multiple ? [...prev, ...uploaded] : uploaded)),
    onSettled: () => onUploadingChange?.(false),
    onError: status =>
      toast.error(
        status === 400
          ? "지원하지 않는 형식의 파일입니다."
          : `${label} 업로드에 실패했습니다.`
      )
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    // 같은 파일을 연달아 골라도 change가 일어나도록 비운다
    e.target.value = "";
    if (files.length === 0) return;
    if (files.some(({ name }) => UNSUPPORTED_NAME.test(name))) {
      toast.error("파일 이름에 , # % ? 는 쓸 수 없습니다.");
      return;
    }
    onUploadingChange?.(true);
    uploadFiles(files);
  };

  return (
    <>
      {readOnly ? (
        urls.length === 0 && <Text $size="body2">등록된 파일이 없습니다.</Text>
      ) : (
        <>
          <input
            ref={inputRef}
            type="file"
            hidden
            multiple={multiple}
            accept={FILE_ACCEPT[type]}
            aria-label={`${label} 파일 선택`}
            onChange={handleChange}
          />
          <FileUpload
            label={isPending ? "업로드 중..." : "파일 추가하기"}
            $width={FORM_FIELD_WIDTH}
            disabled={isPending}
            onClick={() => inputRef.current?.click()}
          />
        </>
      )}
      {urls.length > 0 && (
        <Flex $gap={8} $wrap style={{ maxWidth: FORM_FIELD_WIDTH }}>
          {urls.map(url => (
            <FileDownload
              key={url}
              label={getUploadedFileName(url)}
              fileUrl={toFileUrl(url)}
              onRemove={
                readOnly
                  ? undefined
                  : () => onChange(prev => prev.filter(it => it !== url))
              }
            />
          ))}
        </Flex>
      )}
    </>
  );
};
