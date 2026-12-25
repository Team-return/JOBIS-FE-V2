import {
  Box,
  Button,
  Flex,
  Surface,
  Text,
  useTheme
} from "@jobis/design-system";
import { Children, type ReactNode } from "react";

/** 라벨을 뺀 입력 영역의 폭 */
export const FORM_FIELD_WIDTH = 604;

interface FormPageProps {
  title: string;
  description: string[];
  isSubmitting: boolean;
  submitDisabled?: boolean;
  onCancel: () => void;
  onSubmit: () => void;
  children: ReactNode;
}

/** 회색 바탕에 흰 카드를 쌓는 등록·수정 화면의 틀 */
export const FormPage = ({
  title,
  description,
  isSubmitting,
  submitDisabled = false,
  onCancel,
  onSubmit,
  children
}: FormPageProps) => {
  const { currentTheme: theme } = useTheme();

  return (
    <div style={{ backgroundColor: theme.color.grayScale[20] }}>
      <Flex
        $direction="column"
        $gap={16}
        style={{ width: 850, margin: "0 auto", padding: "56px 0 120px" }}
      >
        <Surface
          $bg={theme.color.grayScale[10]}
          $radius={12}
          $padding={[50, 0]}
        >
          <Text $size="h4" $weight="bold" $align="center">
            {title}
          </Text>
          <Box height={12} />
          {description.map(line => (
            <Text
              key={line}
              $size="body3"
              $align="center"
              $color={theme.color.grayScale[60]}
            >
              {line}
            </Text>
          ))}
        </Surface>
        <div
          // 저장 중에 고친 내용은 저장되지 않고 사라지므로 입력을 모두 막는다
          {...(isSubmitting && { inert: "" })}
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          {children}
        </div>
        <Flex $justify="flex-end" $gap={12}>
          <Button $variant="outline" onClick={onCancel}>
            취소
          </Button>
          <Button
            // 저장 중에는 마우스만 막히므로 키보드로 다시 제출하는 것도 막는다
            onClick={() => {
              if (!isSubmitting) onSubmit();
            }}
            $progressing={isSubmitting}
            disabled={submitDisabled}
          >
            저장
          </Button>
        </Flex>
      </Flex>
    </div>
  );
};

interface FormSectionProps {
  title: string;
  /** 첫 카드에만 필수 표시 안내를 붙인다 */
  showRequiredGuide?: boolean;
  children: ReactNode;
}

export const FormSection = ({
  title,
  showRequiredGuide = false,
  children
}: FormSectionProps) => {
  const { currentTheme: theme } = useTheme();

  return (
    <Surface $bg={theme.color.grayScale[10]} $radius={12} $padding={48}>
      <Flex $justify="space-between" $align="center">
        <Text $size="h6" $weight="bold">
          {title}
        </Text>
        {showRequiredGuide && (
          <Text $size="caption" $color={theme.color.primary[20]}>
            * 표시는 필수 입력 항목입니다.
          </Text>
        )}
      </Flex>
      <Box height={40} />
      <Flex $direction="column" $gap={24}>
        {children}
      </Flex>
    </Surface>
  );
};

interface FormFieldProps {
  label: string;
  required?: boolean;
  /** 스스로 오류를 보여 주지 못하는 입력(드롭다운, 모달로 고르는 값)의 오류 문구 */
  errorMessage?: string;
  $labelWidth?: number;
  children: ReactNode;
}

export const FormField = ({
  label,
  required = false,
  errorMessage,
  $labelWidth = 126,
  children
}: FormFieldProps) => {
  const { currentTheme: theme } = useTheme();

  return (
    <Flex $gap={24} $align="flex-start" $fit>
      <Flex
        $gap={2}
        $align="flex-start"
        $fit
        style={{ width: $labelWidth, flexShrink: 0, paddingTop: 12 }}
      >
        <Text $size="body3">{label}</Text>
        {required && (
          <Text $size="caption" $color={theme.color.primary[20]}>
            *
          </Text>
        )}
      </Flex>
      <Flex $direction="column" $gap={8} $align="flex-start" $fit>
        {Children.toArray(children)}
        {errorMessage && (
          <span data-form-error tabIndex={-1} style={{ outline: "none" }}>
            <Text $span $size="body3" $color={theme.color.subColor.red[20]}>
              {errorMessage}
            </Text>
          </span>
        )}
      </Flex>
    </Flex>
  );
};
