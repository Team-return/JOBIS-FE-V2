import { Flex, Icon, Text, useTheme } from "@jobis/design-system";
import type { ReactNode } from "react";
import { FORM_FIELD_WIDTH } from "../../components";
import type { AreaValues } from "./form";

const CardButton = ({
  label,
  onClick,
  children
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    style={{
      display: "inline-flex",
      padding: 4,
      border: "none",
      background: "none",
      color: "inherit",
      cursor: "pointer"
    }}
  >
    {children}
  </button>
);

interface AreaCardProps {
  area: AreaValues;
  onEdit: () => void;
  onDelete: () => void;
}

export const AreaCard = ({ area, onEdit, onDelete }: AreaCardProps) => {
  const { currentTheme: theme } = useTheme();
  const jobs = area.jobs.map(({ keyword }) => keyword).join(" / ");

  const rows = [
    ["사용기술", area.techs.map(({ keyword }) => keyword).join(", ")],
    ["주요 업무", area.majorTask],
    ["우대사항", area.preferentialTreatment]
  ];

  return (
    <div
      style={{
        width: FORM_FIELD_WIDTH,
        boxSizing: "border-box",
        padding: 20,
        borderRadius: 8,
        border: `1px solid ${theme.color.grayScale[40]}`,
        overflowWrap: "anywhere",
        whiteSpace: "pre-wrap"
      }}
    >
      <Flex $justify="space-between" $align="flex-start" $gap={16}>
        <Text $size="body2" $weight="bold">
          {`${jobs} (${area.hiring}명)`}
        </Text>
        <Flex $fit $gap={4} style={{ color: theme.color.grayScale[60] }}>
          <CardButton label={`${jobs} 수정`} onClick={onEdit}>
            <Icon icon="Edit" size={24} aria-hidden />
          </CardButton>
          <CardButton label={`${jobs} 삭제`} onClick={onDelete}>
            <Icon icon="Close" size={24} aria-hidden />
          </CardButton>
        </Flex>
      </Flex>
      {rows.map(([label, value]) => (
        <Flex
          key={label}
          $gap={16}
          $align="flex-start"
          style={{ marginTop: 8 }}
        >
          <div style={{ width: 64, flexShrink: 0 }}>
            <Text $size="body3" $color={theme.color.grayScale[60]}>
              {label}
            </Text>
          </div>
          <Text $size="body3">{value || "없음"}</Text>
        </Flex>
      ))}
    </div>
  );
};
