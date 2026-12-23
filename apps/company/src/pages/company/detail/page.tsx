import { resetToken, useCompanyMy, type CompanyMyResponse } from "@jobis/api";
import {
  Box,
  Container,
  DetailHeader,
  FileDownload,
  Flex,
  Modal,
  Skeleton,
  Surface,
  Text,
  useModal,
  useTheme
} from "@jobis/design-system";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  formatBusinessNumber,
  formatMoney,
  formatPhone,
  getUploadedFileName,
  toFileUrl
} from "../../../utils";

const COMPANY_TYPE = {
  LEAD: "leader",
  PARTICIPATING: "participation"
} as const;

const InfoRow = ({
  label,
  children
}: {
  label: string;
  children: ReactNode;
}) => {
  const { currentTheme: theme } = useTheme();

  return (
    <Flex $gap={24} $align="flex-start">
      <div style={{ flexShrink: 0 }}>
        <Surface $bg={theme.color.subColor.blue[10]} $radius={8}>
          <Flex
            $align="center"
            $justify="center"
            style={{ width: 112, height: 40 }}
          >
            <Text $size="body3" $color={theme.color.primary[20]}>
              {label}
            </Text>
          </Flex>
        </Surface>
      </div>
      {/* 띄어쓰기 없는 긴 글도 옆 칸을 밀지 않게 줄을 바꾸고, 회사개요의 줄바꿈은 그대로 보여 준다 */}
      <div
        style={{
          minWidth: 0,
          paddingTop: 8,
          overflowWrap: "anywhere",
          whiteSpace: "pre-wrap"
        }}
      >
        {typeof children === "string" ? (
          <Text $size="body2" $color={theme.color.grayScale[80]}>
            {children || "-"}
          </Text>
        ) : (
          children
        )}
      </div>
    </Flex>
  );
};

const Files = ({ urls }: { urls: string[] }) =>
  urls.length > 0 ? (
    <Flex $gap={8} $wrap>
      {urls.map(url => (
        <FileDownload
          key={url}
          label={getUploadedFileName(url)}
          fileUrl={toFileUrl(url)}
        />
      ))}
    </Flex>
  ) : (
    <Text $size="body2">-</Text>
  );

const LogoutModal = ({ onClose }: { onClose: () => void }) => (
  <Modal
    title="로그아웃"
    content="로그아웃 시 다음 접속 때 로그인 해야합니다."
    onClose={onClose}
    onConfirm={() => {
      resetToken();
      // 다른 기업으로 다시 로그인했을 때 앞 기업의 조회 결과가 남지 않도록 새로 불러온다
      window.location.href = "/login";
    }}
  />
);

const CompanyInfo = ({ company }: { company: CompanyMyResponse }) => {
  const { currentTheme: theme } = useTheme();
  const navigate = useNavigate();
  const { open, close } = useModal();
  const businessNumber = formatBusinessNumber(company.biz_no);

  return (
    <>
      <DetailHeader
        type="company"
        title={company.name}
        logoUrl={
          company.company_logo_url
            ? toFileUrl(company.company_logo_url)
            : "/logo.svg"
        }
        businessNumber={businessNumber}
        companyType={COMPANY_TYPE[company.type as keyof typeof COMPANY_TYPE]}
        menuItems={[
          { label: "수정", onClick: () => navigate("/company/detail/edit") },
          {
            label: "로그아웃",
            onClick: () => open(<LogoutModal onClose={close} />)
          }
        ]}
      />
      <Box
        width="100%"
        height={1}
        $bg={theme.color.grayScale[40]}
        $margin={[48, 0]}
      />
      <Flex $gap={80} $align="flex-start">
        <Flex $direction="column" $gap={32} style={{ flex: 3, minWidth: 0 }}>
          <InfoRow label="대표 서비스명">{company.service_name ?? ""}</InfoRow>
          <InfoRow label="회사개요">{company.company_introduce ?? ""}</InfoRow>
          <InfoRow label={company.headquarter ? "주소(본사)" : "주소"}>
            {[company.main_address, company.main_address_detail]
              .filter(Boolean)
              .join(" ")}
          </InfoRow>
          <InfoRow label="대표">{company.representative ?? ""}</InfoRow>
          <InfoRow label="설립일">{company.founded_at ?? ""}</InfoRow>
          <InfoRow label="담당자">{company.manager_name ?? ""}</InfoRow>
          <InfoRow label="담당자 연락처">
            {formatPhone(company.manager_phone_no ?? "")}
          </InfoRow>
          <InfoRow label="이메일">{company.email ?? ""}</InfoRow>
        </Flex>
        <Flex $direction="column" $gap={32} style={{ flex: 2, minWidth: 0 }}>
          <InfoRow label="사업 분야">{company.business_area ?? ""}</InfoRow>
          <InfoRow label="매출액">
            {company.take == null
              ? ""
              : `${formatMoney(String(company.take))}억`}
          </InfoRow>
          <InfoRow label="사업자번호">{businessNumber}</InfoRow>
          <InfoRow label="근로자 수">
            {company.workers_count == null ? "" : `${company.workers_count}명`}
          </InfoRow>
          <InfoRow label="대표 번호">
            {formatPhone(company.representative_phone_no ?? "")}
          </InfoRow>
          <InfoRow label="사업자 등록증">
            <Files
              urls={
                company.biz_registration_url
                  ? [company.biz_registration_url]
                  : []
              }
            />
          </InfoRow>
          <InfoRow label="파일첨부">
            <Files urls={company.attachment_urls ?? []} />
          </InfoRow>
        </Flex>
      </Flex>
    </>
  );
};

export const CompanyDetail = () => {
  const { data, isError } = useCompanyMy();

  return (
    <Container $maxWidth={1000} $padding={[64, 0, 160]}>
      {data ? (
        <CompanyInfo company={data} />
      ) : isError ? (
        <Text $size="body1" $align="center">
          기업 정보를 불러오지 못했습니다.
        </Text>
      ) : (
        <Flex $direction="column" $gap={48}>
          <Skeleton width={320} height={72} $radius={8} />
          <Skeleton width={1000} height={480} $radius={8} />
        </Flex>
      )}
    </Container>
  );
};
