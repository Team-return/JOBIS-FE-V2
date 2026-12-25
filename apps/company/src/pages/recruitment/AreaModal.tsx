import { useCodeList, useCreateCode, type JobType } from "@jobis/api";
import {
  Button,
  Flex,
  Input,
  Modal,
  Text,
  TextArea,
  useTheme
} from "@jobis/design-system";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { SelectChip, SelectedChips } from "../../components";
import { onlyDigits } from "../../utils";
import type { AreaValues, CodeItem } from "./form";

const JOB_GROUPS: { type: JobType; label: string }[] = [
  { type: "WEB", label: "웹프로그래밍" },
  { type: "APP", label: "모바일" },
  { type: "GAME", label: "게임" },
  { type: "EMBEDDED", label: "임베디드" },
  { type: "SECURITY", label: "보안" },
  { type: "AI", label: "인공지능" },
  { type: "ASD", label: "응용프로그래밍" }
];

// 서버 제한
const MAX_HIRING = 127;
const MAX_KEYWORD_LENGTH = 30;

const ADD_ERROR_MESSAGE = "직접 추가하지 못했습니다. 다시 시도해주세요.";

const EMPTY_AREA: AreaValues = {
  jobs: [],
  techs: [],
  hiring: 0,
  majorTask: "",
  preferentialTreatment: ""
};

const isSameKeyword = (a: string, b: string) =>
  a.toLowerCase() === b.toLowerCase();

const mergeCodes = (codes: CodeItem[], added: CodeItem[]) => [
  ...codes,
  ...added.filter(item => !codes.some(({ code }) => code === item.code))
];

/** 한글을 조합하는 중에 누른 엔터는 글자를 확정하는 것이라 넘어간다 */
const onEnter = (action: () => void) => (e: KeyboardEvent) => {
  if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
  e.preventDefault();
  action();
};

const ModalSection = ({
  title,
  description,
  required = false,
  errorMessage,
  children
}: {
  title: string;
  description: string;
  required?: boolean;
  errorMessage?: string;
  children: ReactNode;
}) => {
  const { currentTheme: theme } = useTheme();

  return (
    <Flex $direction="column" $gap={12} role="group" aria-label={title}>
      <div>
        <Text $size="body1" $weight="bold">
          {required ? `${title} *` : title}
        </Text>
        <Text $size="body3" $color={theme.color.grayScale[60]}>
          {description}
        </Text>
      </div>
      {children}
      {errorMessage && (
        <div data-area-error>
          <Text $size="body3" $color={theme.color.subColor.red[20]}>
            {errorMessage}
          </Text>
        </div>
      )}
    </Flex>
  );
};

const getErrors = ({ jobs, techs, hiring, majorTask }: AreaValues) => ({
  jobs: jobs.length > 0 ? "" : "채용 직무를 선택해주세요.",
  // 서버가 빈 기술 목록을 거절한다
  techs: techs.length > 0 ? "" : "사용 기술을 선택해주세요.",
  hiring: hiring > 0 ? "" : "채용 인원을 입력해주세요.",
  majorTask: majorTask.trim() ? "" : "상세 직무를 입력해주세요."
});

interface AreaModalProps {
  /** 비어 있으면 새 모집분야를 추가한다 */
  area?: AreaValues;
  onClose: () => void;
  onConfirm: (area: AreaValues) => void;
}

export const AreaModal = ({
  area = EMPTY_AREA,
  onClose,
  onConfirm
}: AreaModalProps) => {
  const { currentTheme: theme } = useTheme();
  const [values, setValues] = useState(area);
  // 공개 목록에 없는 코드. 저장돼 있던 것과 지금 직접 추가한 것을 해제해도 다시 고를 수 있게 남긴다
  const [addedJobs, setAddedJobs] = useState(area.jobs);
  const [addedTechs, setAddedTechs] = useState(area.techs);
  const [jobInput, setJobInput] = useState("");
  const [techInput, setTechInput] = useState("");

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [addError, setAddError] = useState<"JOB" | "TECH" | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const { data: jobData } = useCodeList({ type: "JOB" });
  const { data: techData } = useCodeList({ type: "TECH" });
  const { mutate: createCode, isPending } = useCreateCode({
    onMutate: () => setAddError(null),
    onError: (_, request) =>
      setAddError(request.code_type === "JOB" ? "JOB" : "TECH")
  });

  const jobCodes = jobData?.codes ?? [];
  const groupedJobs = jobCodes.filter(job =>
    JOB_GROUPS.some(({ type }) => type === job.job_type)
  );
  const etcJobs = mergeCodes(jobCodes, addedJobs).filter(
    ({ code }) => !groupedJobs.some(job => job.code === code)
  );
  const jobs = [...groupedJobs, ...etcJobs];
  const techs = mergeCodes(techData?.codes ?? [], addedTechs);
  const techKeyword = techInput.trim();
  const foundTechs = techs.filter(({ keyword }) =>
    keyword.toLowerCase().includes(techKeyword.toLowerCase())
  );
  const canAddTech =
    !!techKeyword &&
    !techs.some(({ keyword }) => isSameKeyword(keyword, techKeyword));

  const add = (key: "jobs" | "techs", item: CodeItem) =>
    setValues(prev => ({ ...prev, [key]: mergeCodes(prev[key], [item]) }));

  const toggle = (key: "jobs" | "techs", { code, keyword }: CodeItem) =>
    setValues(prev => ({
      ...prev,
      [key]: prev[key].some(item => item.code === code)
        ? prev[key].filter(item => item.code !== code)
        : [...prev[key], { code, keyword }]
    }));

  const isSelected = (key: "jobs" | "techs", code: number) =>
    values[key].some(item => item.code === code);

  const addJob = () => {
    const keyword = jobInput.trim();
    if (!keyword || isPending) return;

    const existing = jobs.find(job => isSameKeyword(job.keyword, keyword));
    if (existing) {
      add("jobs", { code: existing.code, keyword: existing.keyword });
      setJobInput("");
      return;
    }
    createCode(
      { code_type: "JOB", job_type: "ETC", keyword },
      {
        onSuccess: ({ code_id: code }) => {
          setAddedJobs(prev => mergeCodes(prev, [{ code, keyword }]));
          add("jobs", { code, keyword });
          setJobInput("");
        }
      }
    );
  };

  const addTech = () => {
    if (!techKeyword || isPending) return;

    const existing = techs.find(tech =>
      isSameKeyword(tech.keyword, techKeyword)
    );
    if (existing) {
      add("techs", { code: existing.code, keyword: existing.keyword });
      setTechInput("");
      return;
    }
    createCode(
      { code_type: "TECH", keyword: techKeyword },
      {
        onSuccess: ({ code_id: code }) => {
          const tech = { code, keyword: techKeyword };
          setAddedTechs(prev => mergeCodes(prev, [tech]));
          add("techs", tech);
          setTechInput("");
        }
      }
    );
  };

  // 확인을 한 번 누르기 전에는 오류를 보여 주지 않는다
  const errors = isSubmitted ? getErrors(values) : undefined;

  const handleConfirm = () => {
    if (Object.values(getErrors(values)).every(message => !message)) {
      onConfirm(values);
      return;
    }
    setIsSubmitted(true);
    requestAnimationFrame(() =>
      bodyRef.current
        ?.querySelector("[data-area-error]")
        ?.scrollIntoView({ block: "center" })
    );
  };

  const renderJobs = (items: CodeItem[]) =>
    items.map(job => (
      <SelectChip
        key={job.code}
        label={job.keyword}
        selected={isSelected("jobs", job.code)}
        onClick={() => toggle("jobs", job)}
      />
    ));

  const jobRow = (label: string, children: ReactNode) => (
    <Flex key={label} $gap={16} $align="flex-start">
      <div style={{ width: 104, flexShrink: 0, paddingTop: 6 }}>
        <Text $size="body3" $color={theme.color.grayScale[60]}>
          {label}
        </Text>
      </div>
      <Flex $gap={8} $wrap $align="center">
        {children}
      </Flex>
    </Flex>
  );

  return (
    <Modal
      title={area === EMPTY_AREA ? "모집분야 추가" : "모집분야 수정"}
      content="* 표시는 필수 입력 항목입니다."
      $width={760}
      onClose={onClose}
      onConfirm={handleConfirm}
      confirmDisabled={isPending}
      // 적던 내용이 바깥이나 Esc를 잘못 눌러 사라지지 않게 한다
      disableBackdropClick
      disableEscapeKey
    >
      <div
        ref={bodyRef}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 32,
          maxHeight: "60vh",
          overflowY: "auto",
          padding: "8px 8px 0 0"
        }}
      >
        <ModalSection
          title="채용직무"
          description="아래 제시된 분야중 해당하는 분야를 선택하세요."
          required
          errorMessage={addError === "JOB" ? ADD_ERROR_MESSAGE : errors?.jobs}
        >
          {JOB_GROUPS.map(({ type, label }) =>
            jobRow(
              label,
              renderJobs(jobCodes.filter(job => job.job_type === type))
            )
          )}
          {jobRow(
            "기타",
            <>
              {renderJobs(etcJobs)}
              <Input
                $width={180}
                placeholder="직접 추가"
                maxLength={MAX_KEYWORD_LENGTH}
                value={jobInput}
                onChange={setJobInput}
                onKeyDown={onEnter(addJob)}
              />
              <Button
                $size="sm"
                $variant="outline"
                onClick={addJob}
                disabled={!jobInput.trim() || isPending}
              >
                추가
              </Button>
            </>
          )}
        </ModalSection>

        <ModalSection
          title="사용기술"
          description="해당 직무에 필요한 기술을 선택하세요."
          required
          errorMessage={addError === "TECH" ? ADD_ERROR_MESSAGE : errors?.techs}
        >
          <SelectedChips
            items={values.techs.map(({ code, keyword }) => ({
              key: code,
              label: keyword
            }))}
            onRemove={key =>
              setValues(prev => ({
                ...prev,
                techs: prev.techs.filter(({ code }) => code !== key)
              }))
            }
          />
          <Input
            placeholder="기술 검색 (없는 기술은 직접 입력)"
            maxLength={MAX_KEYWORD_LENGTH}
            value={techInput}
            onChange={setTechInput}
            onKeyDown={onEnter(addTech)}
          />
          <div style={{ maxHeight: 168, overflowY: "auto" }}>
            <Flex $gap={8} $wrap>
              {canAddTech && (
                <SelectChip
                  label={`직접 추가: ${techKeyword}`}
                  selected={false}
                  onClick={addTech}
                />
              )}
              {foundTechs.map(tech => (
                <SelectChip
                  key={tech.code}
                  label={tech.keyword}
                  selected={isSelected("techs", tech.code)}
                  onClick={() => toggle("techs", tech)}
                />
              ))}
            </Flex>
          </div>
        </ModalSection>

        <ModalSection
          title="채용인원"
          description="채용할 인원을 입력해주세요."
          required
          errorMessage={errors?.hiring}
        >
          <Input
            $width={180}
            placeholder="nn"
            $suffix="명"
            value={values.hiring ? String(values.hiring) : ""}
            onChange={value =>
              setValues(prev => ({
                ...prev,
                hiring: Math.min(Number(onlyDigits(value)), MAX_HIRING)
              }))
            }
          />
        </ModalSection>

        <ModalSection
          title="상세직무"
          description="해당 직무에서 하는 일을 상세하게 입력해주세요."
          required
          errorMessage={errors?.majorTask}
        >
          <TextArea
            placeholder="직접입력"
            rows={5}
            maxLength={3500}
            value={values.majorTask}
            onChange={majorTask => setValues(prev => ({ ...prev, majorTask }))}
          />
        </ModalSection>

        <ModalSection title="우대사항" description="우대사항을 입력해주세요.">
          <TextArea
            placeholder="직접입력"
            rows={4}
            maxLength={500}
            value={values.preferentialTreatment}
            onChange={preferentialTreatment =>
              setValues(prev => ({ ...prev, preferentialTreatment }))
            }
          />
        </ModalSection>
      </div>
    </Modal>
  );
};
