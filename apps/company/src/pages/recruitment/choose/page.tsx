import { useRecruitmentExists } from "@jobis/api";
import { Box, Flex, Text, useTheme, useToast } from "@jobis/design-system";
import { useNavigate } from "react-router-dom";

interface TypeButtonProps {
  title: string;
  description: string;
  filled?: boolean;
  onClick: () => void;
}

const TypeButton = ({
  title,
  description,
  filled = false,
  onClick
}: TypeButtonProps) => {
  const { currentTheme: theme } = useTheme();
  const primary = theme.color.primary[20];
  const white = theme.color.grayScale[10];

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: "100%",
        minHeight: 104,
        padding: 16,
        borderRadius: 8,
        border: `1px solid ${primary}`,
        backgroundColor: filled ? primary : white,
        font: "inherit",
        textAlign: "left",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        gap: 4
      }}
    >
      <Text
        $span
        $size="body1"
        $weight="bold"
        $color={filled ? white : primary}
      >
        {title}
      </Text>
      <Text
        $span
        $size="caption"
        $color={filled ? white : theme.color.grayScale[60]}
      >
        {description}
      </Text>
    </button>
  );
};

export const RecruitmentChoose = () => {
  const { currentTheme: theme } = useTheme();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, refetch } = useRecruitmentExists();

  const start = async (
    type: "experiential" | "winter_intern",
    typeName: string,
    path: string
  ) => {
    // 아직 조회 중이면 끝나기를 기다리고, 실패했으면 다시 조회한다
    const exists = data ?? (await refetch()).data;
    if (!exists) {
      toast.error(
        "모집의뢰서 등록 여부를 확인하지 못했습니다. 잠시 후 다시 시도해주세요."
      );
    } else if (exists[type]) {
      toast.error(`${typeName} 모집의뢰서가 이미 존재합니다`);
    } else {
      navigate(path);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        backgroundColor: theme.color.grayScale[30]
      }}
    >
      <div
        style={{
          width: 480,
          minHeight: 600,
          boxSizing: "border-box",
          padding: 44,
          backgroundColor: theme.color.grayScale[10]
        }}
      >
        <Text $size="h5" $weight="bold">
          실습 종류 선택
        </Text>
        <Box height={8} />
        <Text $size="body3" $color={theme.color.grayScale[60]}>
          동계 체험형 현장실습과 채용형 현장실습 중
        </Text>
        <Text $size="body3" $color={theme.color.grayScale[60]}>
          한 가지를 선택해 주세요.
        </Text>
        <Box height={36} />
        <Flex $direction="column" $gap={12}>
          <TypeButton
            title="채용형 현장실습 🤝"
            description="3학년 학생들을 대상으로 한 현장실습이며, 현장실습 이후 근로계약으로 연계 될 예정입니다."
            filled
            onClick={() => void start("experiential", "채용형", "/write")}
          />
          <TypeButton
            title="동계 체험형 현장실습 ❄️"
            description="2학년 학생들을 대상으로 한 현장실습이며, 겨울방학 약 6주간 인턴형식으로 현장실습을 나갈 예정입니다."
            onClick={() =>
              void start("winter_intern", "동계 체험형", "/write/winter")
            }
          />
        </Flex>
      </div>
    </div>
  );
};
