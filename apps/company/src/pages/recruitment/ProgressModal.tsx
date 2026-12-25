import type { InterviewType } from "@jobis/api";
import { Flex, Icon, Modal, Text, useTheme } from "@jobis/design-system";
import { useState, type ReactNode } from "react";
import { SelectChip } from "../../components";
import { HIRING_PROGRESS_LABEL } from "./form";

const PROGRESS_TYPES = Object.keys(HIRING_PROGRESS_LABEL) as InterviewType[];

const MoveButton = ({
  label,
  disabled,
  onClick,
  children
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    style={{
      display: "inline-flex",
      padding: 2,
      border: "none",
      background: "none",
      color: "inherit",
      cursor: disabled ? "default" : "pointer",
      opacity: disabled ? 0.3 : 1
    }}
  >
    {children}
  </button>
);

interface ProgressModalProps {
  progress: InterviewType[];
  onClose: () => void;
  onConfirm: (progress: InterviewType[]) => void;
}

export const ProgressModal = ({
  progress,
  onClose,
  onConfirm
}: ProgressModalProps) => {
  const { currentTheme: theme } = useTheme();
  const [selected, setSelected] = useState(progress);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

  const toggle = (type: InterviewType) =>
    setSelected(prev =>
      prev.includes(type) ? prev.filter(it => it !== type) : [...prev, type]
    );

  const move = (from: number, to: number) =>
    setSelected(prev => {
      const next = [...prev];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });

  return (
    <Modal
      title="채용절차"
      content="진행할 절차를 고르고, 끌어서 순서를 바꿔주세요."
      $width={640}
      onClose={onClose}
      onConfirm={() => onConfirm(selected)}
    >
      <Flex $gap={24} $align="flex-start" style={{ minHeight: 320 }}>
        <ol
          aria-label="고른 채용절차"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            margin: 0,
            padding: 0,
            listStyle: "none"
          }}
        >
          {selected.length === 0 && (
            <Text $size="body3" $color={theme.color.grayScale[60]}>
              오른쪽에서 절차를 골라주세요.
            </Text>
          )}
          {selected.map((type, index) => {
            // 서버에는 이 화면에서 고를 수 없는 ETC(기타)도 있다
            const label = HIRING_PROGRESS_LABEL[type] ?? "기타";

            return (
              <li
                key={type}
                draggable
                onDragStart={() => setDraggingIndex(index)}
                onDragOver={e => {
                  e.preventDefault();
                  if (draggingIndex === null || draggingIndex === index) return;
                  move(draggingIndex, index);
                  setDraggingIndex(index);
                }}
                onDrop={e => e.preventDefault()}
                onDragEnd={() => setDraggingIndex(null)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 12px",
                  borderRadius: 8,
                  cursor: "grab",
                  color: theme.color.grayScale[60],
                  backgroundColor: theme.color.grayScale[20],
                  opacity: draggingIndex === index ? 0.5 : 1
                }}
              >
                <Text $size="body3">{`${index + 1}. ${label}`}</Text>
                <Flex $fit>
                  <MoveButton
                    label={`${label} 위로`}
                    disabled={index === 0}
                    onClick={() => move(index, index - 1)}
                  >
                    <Icon icon="ChevronUp" size={20} aria-hidden />
                  </MoveButton>
                  <MoveButton
                    label={`${label} 아래로`}
                    disabled={index === selected.length - 1}
                    onClick={() => move(index, index + 1)}
                  >
                    <Icon icon="ChevronDown" size={20} aria-hidden />
                  </MoveButton>
                </Flex>
              </li>
            );
          })}
        </ol>
        <Flex $gap={8} $wrap style={{ flex: 1 }}>
          {PROGRESS_TYPES.map(type => (
            <SelectChip
              key={type}
              label={HIRING_PROGRESS_LABEL[type]}
              selected={selected.includes(type)}
              onClick={() => toggle(type)}
            />
          ))}
        </Flex>
      </Flex>
    </Modal>
  );
};
