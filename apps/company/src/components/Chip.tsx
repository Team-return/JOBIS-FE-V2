import { Flex, Icon, Text, useTheme } from "@jobis/design-system";

const CHIP_STYLE = {
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  padding: "6px 12px",
  borderRadius: 999,
  font: "inherit"
} as const;

interface SelectChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

/** 눌러서 고르고 다시 눌러 해제하는 칩 */
export const SelectChip = ({ label, selected, onClick }: SelectChipProps) => {
  const { currentTheme: theme } = useTheme();

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      style={{
        ...CHIP_STYLE,
        cursor: "pointer",
        border: `1px solid ${selected ? theme.color.primary[20] : theme.color.grayScale[40]}`,
        backgroundColor: selected
          ? theme.color.primary[20]
          : theme.color.grayScale[10]
      }}
    >
      <Text
        $span
        $size="body3"
        $color={
          selected ? theme.color.grayScale[10] : theme.color.grayScale[70]
        }
      >
        {label}
      </Text>
    </button>
  );
};

interface SelectedChipsProps {
  items: { key: string | number; label: string }[];
  onRemove: (key: string | number) => void;
}

/** 고른 항목을 늘어놓고 하나씩 지우게 한다 */
export const SelectedChips = ({ items, onRemove }: SelectedChipsProps) => {
  const { currentTheme: theme } = useTheme();
  const color = theme.color.primary[20];

  if (items.length === 0) return null;

  return (
    <Flex $gap={8} $wrap>
      {items.map(({ key, label }) => (
        <span
          key={key}
          style={{ ...CHIP_STYLE, color, border: `1px solid ${color}` }}
        >
          <Text $span $size="body3" $color={color}>
            {label}
          </Text>
          <button
            type="button"
            aria-label={`${label} 삭제`}
            onClick={() => onRemove(key)}
            style={{
              display: "inline-flex",
              padding: 0,
              border: "none",
              background: "none",
              color: "inherit",
              cursor: "pointer"
            }}
          >
            <Icon icon="Close" size={18} aria-hidden />
          </button>
        </span>
      ))}
    </Flex>
  );
};
