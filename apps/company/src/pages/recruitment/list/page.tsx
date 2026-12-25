import { useMyRecruitments } from "@jobis/api";
import {
  Button,
  Flex,
  Icon,
  Image,
  Skeleton,
  Surface,
  Text,
  useTheme
} from "@jobis/design-system";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";

type Recruitment = NonNullable<
  ReturnType<typeof useMyRecruitments>["data"]
>["my_recruitments"][number];

const RecruitmentRow = ({ recruitment }: { recruitment: Recruitment }) => {
  const { currentTheme: theme } = useTheme();
  const { jobs, hiring } = recruitment.recruitment_areas;
  const title = `채용분야 : ${jobs.join(" / ")} (${hiring})`;

  return (
    <li style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Surface
          $bg={theme.color.grayScale[20]}
          $radius={8}
          $padding={[16, 20]}
        >
          <Flex $align="center" $justify="space-between" $gap={24}>
            <Flex $align="center" $gap={12} style={{ minWidth: 0 }}>
              <span
                style={{
                  display: "inline-flex",
                  color: theme.color.primary[20]
                }}
              >
                <Icon icon="Recruitment" size={28} aria-hidden />
              </span>
              <Text $size="body2">{title}</Text>
            </Flex>
            <div style={{ flexShrink: 0 }}>
              <Text $size="body2" $color={theme.color.grayScale[60]}>
                {`생성일 : ${recruitment.created_at.slice(0, 10)}`}
              </Text>
            </div>
          </Flex>
        </Surface>
      </div>
      <Link
        to={`/edit/${recruitment.id}`}
        aria-label={`${title} 수정`}
        style={{ display: "inline-flex", color: theme.color.grayScale[60] }}
      >
        <Icon icon="Edit" size={28} aria-hidden />
      </Link>
    </li>
  );
};

const EmptyList = () => {
  const { currentTheme: theme } = useTheme();
  const navigate = useNavigate();

  return (
    <Flex
      $direction="column"
      $align="center"
      $gap={24}
      style={{ padding: "160px 0" }}
    >
      <Image src="/empty-recruitment.svg" alt="" width={120} height={120} />
      <Text $size="h6" $color={theme.color.grayScale[60]}>
        모집 의뢰서가 없습니다.
      </Text>
      <Button $padding={[0, 80]} onClick={() => navigate("/choose")}>
        추가하기
      </Button>
    </Flex>
  );
};

const ListCard = ({ children }: { children: ReactNode }) => {
  const { currentTheme: theme } = useTheme();
  const navigate = useNavigate();

  return (
    <div
      style={{
        backgroundColor: theme.color.grayScale[20],
        padding: "56px 0 120px"
      }}
    >
      <div style={{ width: 1000, margin: "0 auto" }}>
        <Surface $bg={theme.color.grayScale[10]} $radius={12} $padding={56}>
          <Flex $direction="column" $gap={48}>
            <Flex $align="center" $gap={12}>
              <Text $size="h5" $weight="bold">
                모집의뢰서
              </Text>
              <Button
                $variant="outline"
                $size="sm"
                style={{ borderRadius: 999 }}
                onClick={() => navigate("/choose")}
              >
                + 추가
              </Button>
            </Flex>
            {children}
          </Flex>
        </Surface>
      </div>
    </div>
  );
};

export const RecruitmentList = () => {
  const { data, isError } = useMyRecruitments();

  if (data?.my_recruitments.length === 0) return <EmptyList />;

  return (
    <ListCard>
      {data ? (
        <ul
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            margin: 0,
            padding: 0,
            listStyle: "none"
          }}
        >
          {data.my_recruitments.map(recruitment => (
            <RecruitmentRow key={recruitment.id} recruitment={recruitment} />
          ))}
        </ul>
      ) : isError ? (
        <Text $size="body1">모집의뢰서를 불러오지 못했습니다.</Text>
      ) : (
        <Skeleton width={888} height={240} $radius={8} />
      )}
    </ListCard>
  );
};
