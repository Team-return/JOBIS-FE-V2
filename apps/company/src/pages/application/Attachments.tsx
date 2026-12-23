import type { AttachmentType } from "@jobis/api";
import {
  Button,
  downloadFile,
  Flex,
  Icon,
  Surface,
  Text,
  useTheme,
  useToast
} from "@jobis/design-system";
import { useEffect, useRef, useState } from "react";
import { getUploadedFileName, toExternalUrl, toFileUrl } from "../../utils";

interface Attachment {
  url: string;
  type: AttachmentType;
}

/** 링크는 주소를, 파일은 업로드 접두사를 뗀 원래 파일명을 보여 준다 */
const getLabel = ({ url, type }: Attachment) =>
  type === "FILE" ? getUploadedFileName(url) : url.replace(/^https?:\/\//i, "");

export const Attachments = ({
  studentName,
  attachments
}: {
  studentName: string;
  attachments: Attachment[];
}) => {
  const { currentTheme: theme } = useTheme();
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (attachments.length === 0) {
    return (
      <Text $size="body2" $color={theme.color.grayScale[60]}>
        -
      </Text>
    );
  }

  const openAttachment = ({ url, type }: Attachment) => {
    if (type === "FILE") {
      void downloadFile(toFileUrl(url), getUploadedFileName(url));
      return;
    }
    const externalUrl = toExternalUrl(url);
    if (externalUrl) window.open(externalUrl, "_blank", "noopener");
    else toast.error("열 수 없는 링크입니다.");
  };

  const firstLabel = getLabel(attachments[0]);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label={`${studentName} 첨부파일 ${attachments.length}개`}
        onClick={() => setIsOpen(prev => !prev)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: 8,
          border: "none",
          background: "none",
          font: "inherit",
          color: theme.color.grayScale[60],
          cursor: "pointer"
        }}
      >
        <span
          title={firstLabel}
          style={{
            maxWidth: 200,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
          }}
        >
          <Text $span $size="body2" $color={theme.color.grayScale[60]}>
            {firstLabel}
          </Text>
        </span>
        {attachments.length > 1 && (
          <Text $span $size="body2" $color={theme.color.grayScale[60]}>
            {`외 ${attachments.length - 1}개`}
          </Text>
        )}
        <Icon
          icon={isOpen ? "ChevronUp" : "ChevronDown"}
          size={16}
          aria-hidden
        />
      </button>
      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: "50%",
            transform: "translateX(-50%)",
            width: 380,
            zIndex: 1
          }}
        >
          <Surface
            $bg={theme.color.grayScale[10]}
            $padding={16}
            $radius={8}
            $shadow
          >
            <Flex $direction="column" $gap={12}>
              {attachments.map((attachment, index) => (
                <Flex
                  key={index}
                  $align="center"
                  $justify="space-between"
                  $gap={12}
                >
                  <Flex
                    $align="center"
                    $gap={8}
                    $fit
                    style={{ minWidth: 0, color: theme.color.grayScale[60] }}
                  >
                    <Icon
                      icon={attachment.type === "FILE" ? "Document" : "Link"}
                      size={20}
                      aria-hidden
                      style={{ flexShrink: 0 }}
                    />
                    <span style={{ wordBreak: "break-all" }}>
                      <Text
                        $span
                        $size="body3"
                        $color={theme.color.grayScale[70]}
                      >
                        {getLabel(attachment)}
                      </Text>
                    </span>
                  </Flex>
                  <Button
                    $size="sm"
                    $variant="outline"
                    onClick={() => openAttachment(attachment)}
                  >
                    {attachment.type === "FILE" ? "다운로드" : "링크이동"}
                  </Button>
                </Flex>
              ))}
            </Flex>
          </Surface>
        </div>
      )}
    </div>
  );
};
