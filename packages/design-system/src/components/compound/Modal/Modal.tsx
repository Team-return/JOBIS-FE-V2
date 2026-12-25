import { useEffect } from "react";
import styled from "@emotion/styled";
import { Props } from "./Modal.types";
// 배럴을 거치면 themes -> hooks -> Toast -> 배럴 순환에 걸려
// 모듈 최상위의 styled(Text)가 undefined를 받는다. 모듈을 직접 가리킨다
import { Text } from "@/components/core/Text";
import { Button } from "@/components/core/Button";
import { Flex } from "@/components/primitive/Flex";
import { useTheme } from "@/hooks";
import { parseValue } from "@/utils";
import type { DimensionValue } from "@/utils/type";

const Backdrop = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalWrapper = styled.div<{ $width: DimensionValue }>`
  background-color: ${({ theme }) => theme.color.grayScale[10]};
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  width: ${({ $width }) => parseValue($width)};
`;

const TitleAndContentContainer = styled.div<{ $hasChildren: boolean }>`
  margin-bottom: ${({ $hasChildren }) => ($hasChildren ? 32 : 66)}px;
`;

const ChildrenContainer = styled.div`
  margin-top: 8px;
`;

const ContentContainer = styled(Text)`
  margin-top: 8px;
`;

export const Modal = ({
  title,
  content,
  onConfirm,
  onClose,
  children,
  $width = 440,
  confirmDisabled = false,
  disableBackdropClick = false,
  disableEscapeKey = false
}: Props) => {
  const { currentTheme: theme } = useTheme();

  useEffect(() => {
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !disableEscapeKey) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, disableEscapeKey]);

  return (
    <Backdrop onClick={() => !disableBackdropClick && onClose()}>
      <ModalWrapper
        $width={$width}
        role="dialog"
        aria-modal="true"
        onClick={e => e.stopPropagation()}
      >
        <TitleAndContentContainer $hasChildren={!!children}>
          <Text $size="h5" $weight="bold">
            {title}
          </Text>
          <ContentContainer $size="body1" $color={theme.color.grayScale[60]}>
            {content}
          </ContentContainer>
          {children && <ChildrenContainer>{children}</ChildrenContainer>}
        </TitleAndContentContainer>
        <Flex $justify="flex-end" $gap={8}>
          <Button $size="md" $variant="outline" onClick={onClose}>
            취소
          </Button>
          <Button
            $size="md"
            $variant="contained"
            onClick={onConfirm}
            disabled={confirmDisabled}
          >
            확인
          </Button>
        </Flex>
      </ModalWrapper>
    </Backdrop>
  );
};
