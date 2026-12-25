import {
  Button,
  Checkbox,
  Flex,
  Input,
  Text,
  TextArea,
  useTheme
} from "@jobis/design-system";
import { useEffect, useState } from "react";
import {
  FORM_FIELD_WIDTH,
  FormField,
  FormPage,
  FormSection,
  SelectedChips
} from "../../components";
import {
  formatDateInput,
  formatMoney,
  formatTimeInput,
  getToday,
  onlyDigits,
  useForm
} from "../../utils";
import { AreaCard } from "./AreaCard";
import { AreaModal } from "./AreaModal";
import {
  DOCUMENT_OPTIONS,
  getRecruitmentValidators,
  HIRING_PROGRESS_LABEL,
  type AreaValues,
  type RecruitmentFormValues
} from "./form";
import { LicenseModal } from "./LicenseModal";
import { ProgressModal } from "./ProgressModal";

const HALF_WIDTH = 272;

type OpenedModal =
  | { type: "area"; index?: number }
  | { type: "license" }
  | { type: "progress" };

interface RecruitmentFormProps {
  mode: "create" | "edit";
  winterIntern: boolean;
  initialValues: RecruitmentFormValues;
  savedStartDate?: string | null;
  isSubmitting: boolean;
  onDirtyChange: (isDirty: boolean) => void;
  onCancel: () => void;
  onSubmit: (
    values: RecruitmentFormValues,
    /** 새로 저장된 모집분야에 서버가 준 id를 붙인다 */
    setAreaId: (area: AreaValues, id: number) => void
  ) => void;
}

export const RecruitmentForm = ({
  mode,
  winterIntern,
  initialValues,
  savedStartDate,
  isSubmitting,
  onDirtyChange,
  onCancel,
  onSubmit
}: RecruitmentFormProps) => {
  const { currentTheme: theme } = useTheme();
  const [modal, setModal] = useState<OpenedModal | null>(null);
  const closeModal = () => setModal(null);

  const { values, setValue, setValues, errors, isDirty, validate } = useForm(
    initialValues,
    getRecruitmentValidators(savedStartDate)
  );

  useEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange]);

  const checkboxProps = {
    $labelSize: "body3",
    $labelColor: theme.color.grayScale[60]
  } as const;

  const toggleAlwaysOpen = (isAlwaysOpen: boolean) =>
    setValues(prev => ({
      ...prev,
      isAlwaysOpen,
      startDate: isAlwaysOpen ? "" : initialValues.startDate || getToday(),
      endDate: isAlwaysOpen ? "" : initialValues.endDate
    }));

  const confirmArea = (area: AreaValues, index?: number) => {
    setValues(prev => ({
      ...prev,
      areas:
        index === undefined
          ? [...prev.areas, area]
          : prev.areas.map((it, i) => (i === index ? area : it))
    }));
    closeModal();
  };

  const setAreaId = (area: AreaValues, id: number) =>
    setValues(prev => ({
      ...prev,
      areas: prev.areas.map(it => (it === area ? { ...it, id } : it))
    }));

  const typeName = winterIntern ? "체험형" : "채용형";

  return (
    <FormPage
      title={`모집의뢰서 ${mode === "edit" ? "수정" : "등록"} (${typeName})`}
      description={[
        "등록된 정보는 본 시스템을 통해 접수된 건에 한하여",
        "정식적으로 검토되며, 등록된 정보는 서비스 이용에 활용됩니다."
      ]}
      isSubmitting={isSubmitting}
      onCancel={onCancel}
      onSubmit={() => {
        if (validate()) onSubmit(values, setAreaId);
      }}
    >
      <FormSection title="모집년도" showRequiredGuide>
        <FormField label="모집기간" required>
          <Flex $gap={22} $align="flex-start" $fit>
            <Input
              $width={HALF_WIDTH}
              placeholder="yyyy-mm-dd"
              value={values.startDate}
              onChange={value => setValue("startDate", formatDateInput(value))}
              $errorMessage={errors.startDate}
              disabled={values.isAlwaysOpen}
            />
            <Flex $align="center" $fit style={{ height: 48 }}>
              <Text $size="body1">~</Text>
            </Flex>
            <Input
              $width={HALF_WIDTH}
              placeholder="yyyy-mm-dd"
              value={values.endDate}
              onChange={value => setValue("endDate", formatDateInput(value))}
              $errorMessage={errors.endDate}
              disabled={values.isAlwaysOpen}
            />
          </Flex>
          <Checkbox
            {...checkboxProps}
            label="상시 채용"
            $checked={values.isAlwaysOpen}
            onChange={toggleAlwaysOpen}
          />
        </FormField>
      </FormSection>

      <FormSection title="모집분야">
        <FormField label="모집분야" required errorMessage={errors.areas}>
          {values.areas.map((area, index) => (
            <AreaCard
              key={index}
              area={area}
              onEdit={() => setModal({ type: "area", index })}
              onDelete={() =>
                setValue(
                  "areas",
                  values.areas.filter(it => it !== area)
                )
              }
            />
          ))}
          <Button
            $variant="outline"
            style={{ width: FORM_FIELD_WIDTH }}
            onClick={() => setModal({ type: "area" })}
          >
            + 모집분야 추가
          </Button>
        </FormField>
      </FormSection>

      <FormSection title="자격요건">
        <FormField label="국가자격증" errorMessage={errors.licenses}>
          <Button
            $variant="outline"
            style={{ width: FORM_FIELD_WIDTH }}
            onClick={() => setModal({ type: "license" })}
          >
            + 국가자격증 추가
          </Button>
          <div style={{ maxWidth: FORM_FIELD_WIDTH }}>
            <SelectedChips
              items={values.licenses.map(name => ({ key: name, label: name }))}
              onRemove={name =>
                setValue(
                  "licenses",
                  values.licenses.filter(it => it !== name)
                )
              }
            />
          </div>
        </FormField>
        <FormField label="기타 자격 요건">
          <TextArea
            $width={FORM_FIELD_WIDTH}
            placeholder="기타 자격 요건 입력"
            rows={6}
            maxLength={3000}
            value={values.additionalQualifications}
            onChange={value => setValue("additionalQualifications", value)}
          />
        </FormField>
      </FormSection>

      <FormSection title="근무조건">
        <FormField label="근무시간" required>
          {values.isFlexible ? (
            <Input
              $width={FORM_FIELD_WIDTH}
              placeholder="직접입력"
              maxLength={100}
              value={values.workingHours}
              onChange={value => setValue("workingHours", value)}
              $errorMessage={errors.workingHours}
            />
          ) : (
            <Flex $gap={22} $align="flex-start" $fit>
              <Input
                $width={HALF_WIDTH}
                placeholder="hh:mm"
                value={values.startTime}
                onChange={value =>
                  setValue("startTime", formatTimeInput(value))
                }
                $errorMessage={errors.startTime}
              />
              <Flex $align="center" $fit style={{ height: 48 }}>
                <Text $size="body1">~</Text>
              </Flex>
              <Input
                $width={HALF_WIDTH}
                placeholder="hh:mm"
                value={values.endTime}
                onChange={value => setValue("endTime", formatTimeInput(value))}
                $errorMessage={errors.endTime}
              />
            </Flex>
          )}
          <Checkbox
            {...checkboxProps}
            label="유연근무제"
            $checked={values.isFlexible}
            onChange={checked => setValue("isFlexible", checked)}
          />
        </FormField>
        <FormField label="실습수당" required>
          <Input
            $width={FORM_FIELD_WIDTH}
            placeholder="직접입력"
            $suffix="원/월"
            value={values.trainPay}
            onChange={value =>
              setValue("trainPay", formatMoney(onlyDigits(value)))
            }
            $errorMessage={errors.trainPay}
          />
        </FormField>
        {!winterIntern && (
          <FormField label="정규직 전환 시">
            <Input
              $width={FORM_FIELD_WIDTH}
              placeholder="직접입력"
              maxLength={20}
              $suffix="만원/년"
              value={values.pay}
              onChange={value => setValue("pay", formatMoney(value))}
            />
          </FormField>
        )}
        <FormField label="복리후생">
          <Input
            $width={FORM_FIELD_WIDTH}
            placeholder="직접입력"
            maxLength={550}
            value={values.benefits}
            onChange={value => setValue("benefits", value)}
          />
          {!winterIntern && (
            <Checkbox
              {...checkboxProps}
              label="산업 기능 요원 근무 가능 여부"
              $checked={values.militarySupport}
              onChange={checked => setValue("militarySupport", checked)}
            />
          )}
        </FormField>
      </FormSection>

      <FormSection title="채용절차">
        <FormField
          label="선발절차"
          required
          errorMessage={errors.hiringProgress}
        >
          <Button
            $variant="outline"
            style={{ width: FORM_FIELD_WIDTH }}
            onClick={() => setModal({ type: "progress" })}
          >
            + 절차 추가하기
          </Button>
          {values.hiringProgress.length > 0 && (
            <div style={{ maxWidth: FORM_FIELD_WIDTH }}>
              <Text $size="body2" $color={theme.color.grayScale[60]}>
                {values.hiringProgress
                  .map(type => HIRING_PROGRESS_LABEL[type] ?? "기타")
                  .join(" → ")}
              </Text>
            </div>
          )}
        </FormField>
        <FormField label="제출서류" required>
          <Input
            $width={FORM_FIELD_WIDTH}
            placeholder="직접입력"
            maxLength={100}
            value={values.documentText}
            onChange={value => setValue("documentText", value)}
            $errorMessage={errors.documentText}
          />
          <Flex $gap={20} $fit>
            {DOCUMENT_OPTIONS.map(document => (
              <Checkbox
                {...checkboxProps}
                key={document}
                label={document}
                $checked={values.documents.includes(document)}
                onChange={checked =>
                  setValue(
                    "documents",
                    checked
                      ? [...values.documents, document]
                      : values.documents.filter(it => it !== document)
                  )
                }
              />
            ))}
          </Flex>
        </FormField>
        <FormField label="기타사항">
          <TextArea
            $width={FORM_FIELD_WIDTH}
            placeholder="직접입력"
            maxLength={350}
            value={values.etc}
            onChange={value => setValue("etc", value)}
          />
        </FormField>
        {winterIntern && (
          <FormField label="현장실습 연계 계획">
            <Flex $align="center" $fit style={{ height: 48 }}>
              <Checkbox
                {...checkboxProps}
                label="연계 가능"
                $checked={values.integrationPlan}
                onChange={checked => setValue("integrationPlan", checked)}
              />
            </Flex>
          </FormField>
        )}
      </FormSection>

      {modal?.type === "area" && (
        <AreaModal
          area={
            modal.index === undefined ? undefined : values.areas[modal.index]
          }
          onClose={closeModal}
          onConfirm={area => confirmArea(area, modal.index)}
        />
      )}
      {modal?.type === "license" && (
        <LicenseModal
          licenses={values.licenses}
          onClose={closeModal}
          onConfirm={licenses => {
            setValue("licenses", licenses);
            closeModal();
          }}
        />
      )}
      {modal?.type === "progress" && (
        <ProgressModal
          progress={values.hiringProgress}
          onClose={closeModal}
          onConfirm={progress => {
            setValue("hiringProgress", progress);
            closeModal();
          }}
        />
      )}
    </FormPage>
  );
};
