import { useCompanyApplications } from "@jobis/api";
import {
  Container,
  Flex,
  Search,
  Table,
  TableSkeleton,
  Text,
  useTheme
} from "@jobis/design-system";
import { useState } from "react";
import { Attachments } from "./Attachments";

const HEADERS = ["학번", "이름", "지원일자", "첨부파일"];
const COLUMN_WIDTHS = [160, 160, 200, 420];

export const Application = () => {
  const { currentTheme: theme } = useTheme();
  const [search, setSearch] = useState("");
  // 가장 최근 모집의뢰서에 들어와 학교가 기업으로 보낸 지원서만 온다
  const { data, error } = useCompanyApplications();

  const applications = data?.applications ?? [];
  const found = applications.filter(({ student_name: name }) =>
    name.includes(search.trim())
  );

  const getMessage = () => {
    // 모집의뢰서를 한 번도 쓰지 않은 기업은 404가 온다
    if (error && error !== 404) return "지원서를 불러오지 못했습니다.";
    if (error || (data && applications.length === 0)) {
      return "등록된 지원서가 없습니다.";
    }
    return data && found.length === 0 ? "검색 결과가 없습니다." : "";
  };
  const message = getMessage();

  return (
    <Container $maxWidth={1000} $padding={[64, 0, 160]}>
      <Flex $align="flex-end" $gap={8}>
        <Text $size="h5" $weight="bold">
          지원서
        </Text>
        <Text $size="body3">{`총 ${applications.length}개`}</Text>
      </Flex>
      <div style={{ margin: "20px 0" }}>
        <Search
          $width={320}
          placeholder="이름을 입력해주세요"
          value={search}
          onChange={setSearch}
        />
      </div>
      {message ? (
        <div style={{ padding: "160px 0" }}>
          <Text $size="h6" $align="center" $color={theme.color.grayScale[60]}>
            {message}
          </Text>
        </div>
      ) : data ? (
        <Table
          headers={HEADERS}
          columnWidths={COLUMN_WIDTHS}
          rows={found.map(application => [
            application.student_number,
            application.student_name,
            application.created_at,
            <Attachments
              key={application.application_id}
              studentName={application.student_name}
              attachments={application.attachments}
            />
          ])}
        />
      ) : (
        <TableSkeleton columnWidths={COLUMN_WIDTHS} rows={5} />
      )}
    </Container>
  );
};
