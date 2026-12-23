import { useCodeList } from "@jobis/api";
import {
  Button,
  Checkbox,
  Dropdown,
  Flex,
  Image,
  Input,
  Text,
  TextArea,
  useTheme
} from "@jobis/design-system";
import { useCallback, useEffect, useState } from "react";
import {
  AddressSearch,
  FileField,
  FORM_FIELD_WIDTH,
  FormField,
  FormPage,
  FormSection
} from "../../components";
import {
  formatDateInput,
  formatMoney,
  formatPhone,
  onlyDigits,
  toFileUrl,
  useForm
} from "../../utils";
import {
  companyValidators,
  INTRODUCE_MAX_LENGTH,
  type CompanyFormValues
} from "./form";

// 서버가 근로자 수를 2바이트 정수로 저장한다
const MAX_WORKER_NUMBER = 32767;

const formatWorkerNumber = (value: string) => {
  const digits = onlyDigits(value);
  return digits && String(Math.min(Number(digits), MAX_WORKER_NUMBER));
};

interface CompanyFormProps {
  mode: "create" | "edit";
  initialValues: CompanyFormValues;
  isSubmitting: boolean;
  onDirtyChange: (isDirty: boolean) => void;
  onCancel: () => void;
  onSubmit: (values: CompanyFormValues) => void;
}

export const CompanyForm = ({
  mode,
  initialValues,
  isSubmitting,
  onDirtyChange,
  onCancel,
  onSubmit
}: CompanyFormProps) => {
  const { currentTheme: theme } = useTheme();
  const isEdit = mode === "edit";
  const [isAddressOpen, setIsAddressOpen] = useState(false);
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const closeAddress = useCallback(() => setIsAddressOpen(false), []);

  const { values, setValue, setValues, errors, isDirty, validate } = useForm(
    initialValues,
    companyValidators[mode]
  );
  const { data: businessAreas } = useCodeList(
    { type: "BUSINESS_AREA" },
    { enabled: !isEdit }
  );

  useEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange]);

  const setUploadingOf =
    (key: "logoUrls" | "registrationUrls" | "attachmentUrls") =>
    (isUploading: boolean) =>
      setUploading(prev => ({ ...prev, [key]: isUploading }));

  const setFiles =
    (key: "logoUrls" | "registrationUrls" | "attachmentUrls") =>
    (update: (prev: string[]) => string[]) =>
      setValues(prev => ({ ...prev, [key]: update(prev[key]) }));

  return (
    <FormPage
      title={isEdit ? "기업 정보 수정" : "기업 정보 등록"}
      description={[
        "등록된 정보는 본 시스템을 통해 접수된 건에 한하여",
        "정식적으로 검토되며, 등록된 정보는 서비스 이용에 활용됩니다."
      ]}
      isSubmitting={isSubmitting}
      submitDisabled={Object.values(uploading).some(Boolean)}
      onCancel={onCancel}
      onSubmit={() => {
        if (validate()) onSubmit(values);
      }}
    >
      <FormSection title="기업정보" showRequiredGuide>
        <FormField label="기업명" required>
          <Input $width={FORM_FIELD_WIDTH} value={values.name} disabled />
        </FormField>
        <FormField label="사업자번호" required>
          <Input
            $width={FORM_FIELD_WIDTH}
            value={values.businessNumber}
            disabled
          />
        </FormField>
        <FormField label="기업 대표번호" required>
          <Input
            $width={FORM_FIELD_WIDTH}
            placeholder="nnn-nnnn-nnnn"
            value={values.representativePhone}
            onChange={value =>
              setValue("representativePhone", formatPhone(value))
            }
            $errorMessage={errors.representativePhone}
          />
        </FormField>
        {/* 대표자, 설립일, 사업분야, 사업자등록증은 수정 API가 바꾸지 않는다 */}
        <FormField label="대표자" required>
          <Input
            $width={FORM_FIELD_WIDTH}
            placeholder="직접입력"
            maxLength={10}
            value={values.representativeName}
            onChange={value => setValue("representativeName", value)}
            $errorMessage={errors.representativeName}
            disabled={isEdit}
          />
        </FormField>
        <FormField label="설립일" required>
          <Input
            $width={FORM_FIELD_WIDTH}
            placeholder="yyyy-mm-dd"
            value={values.foundedAt}
            onChange={value => setValue("foundedAt", formatDateInput(value))}
            $errorMessage={errors.foundedAt}
            disabled={isEdit}
          />
        </FormField>
        <FormField label="주소(본사)" required>
          <Flex $gap={8} $align="flex-start" $fit>
            <Input
              $width={367}
              placeholder="주소를 검색해주세요"
              value={values.address}
              $errorMessage={errors.address}
              disabled
            />
            <Input
              $width={111}
              placeholder="우편번호"
              value={values.zipCode}
              disabled
            />
            <Button
              $variant="outline"
              $padding={[0, 36]}
              onClick={() => setIsAddressOpen(true)}
            >
              검색
            </Button>
          </Flex>
          <Input
            $width={FORM_FIELD_WIDTH}
            placeholder="상세주소 입력"
            maxLength={50}
            value={values.addressDetail}
            onChange={value => setValue("addressDetail", value)}
            $errorMessage={errors.addressDetail}
          />
          <Checkbox
            label="본사"
            $labelSize="body3"
            $labelColor={theme.color.grayScale[60]}
            $checked={values.headquarter}
            onChange={checked => setValue("headquarter", checked)}
          />
        </FormField>
        <FormField label="매출액(년)" required>
          <Input
            $width={FORM_FIELD_WIDTH}
            placeholder="nn.n"
            maxLength={30}
            $suffix="억/년"
            value={values.take}
            onChange={value => setValue("take", formatMoney(value))}
            $errorMessage={errors.take}
          />
        </FormField>
        <FormField label="총 근로자수(명)" required>
          <Input
            $width={FORM_FIELD_WIDTH}
            placeholder="직접입력"
            $suffix="명"
            value={values.workerNumber}
            onChange={value =>
              setValue("workerNumber", formatWorkerNumber(value))
            }
            $errorMessage={errors.workerNumber}
          />
        </FormField>
        <FormField label="사업분야" required errorMessage={errors.businessArea}>
          {isEdit ? (
            <Input
              $width={FORM_FIELD_WIDTH}
              value={values.businessArea}
              disabled
            />
          ) : (
            <Dropdown
              $width={FORM_FIELD_WIDTH}
              $placeholder="선택 안함"
              options={(businessAreas?.codes ?? []).map(
                ({ code, keyword }) => ({
                  label: keyword,
                  value: String(code)
                })
              )}
              value={values.businessArea}
              onChange={value => setValue("businessArea", value)}
            />
          )}
        </FormField>
      </FormSection>

      <FormSection title="담당자">
        <Flex $gap={28}>
          <FormField label="담당자명" required>
            <Input
              $width={230}
              placeholder="직접입력"
              maxLength={10}
              value={values.managerName}
              onChange={value => setValue("managerName", value)}
              $errorMessage={errors.managerName}
            />
          </FormField>
          <FormField label="전화번호" required $labelWidth={72}>
            <Input
              $width={250}
              placeholder="nnn-nnnn-nnnn"
              value={values.managerPhone}
              onChange={value => setValue("managerPhone", formatPhone(value))}
              $errorMessage={errors.managerPhone}
            />
          </FormField>
        </Flex>
        <FormField label="이메일" required>
          <Input
            $width={FORM_FIELD_WIDTH}
            placeholder="직접입력"
            maxLength={30}
            value={values.email}
            onChange={value => setValue("email", value)}
            $errorMessage={errors.email}
          />
        </FormField>
      </FormSection>

      <FormSection title="회사소개">
        <FormField label="대표서비스명" required>
          <Input
            $width={FORM_FIELD_WIDTH}
            placeholder="직접입력"
            maxLength={40}
            value={values.serviceName}
            onChange={value => setValue("serviceName", value)}
            $errorMessage={errors.serviceName}
          />
        </FormField>
        <FormField label="회사개요" required>
          <TextArea
            $width={FORM_FIELD_WIDTH}
            placeholder="직접입력"
            rows={8}
            maxLength={INTRODUCE_MAX_LENGTH}
            value={values.introduce}
            onChange={value => setValue("introduce", value)}
            $errorMessage={errors.introduce}
          />
          <div style={{ alignSelf: "flex-end" }}>
            <Text $size="caption" $color={theme.color.grayScale[60]}>
              {`${values.introduce.length}/${INTRODUCE_MAX_LENGTH}`}
            </Text>
          </div>
        </FormField>
        <FormField label="사업자등록증">
          <FileField
            label="사업자등록증"
            urls={values.registrationUrls}
            readOnly={isEdit}
            onUploadingChange={setUploadingOf("registrationUrls")}
            onChange={setFiles("registrationUrls")}
          />
        </FormField>
        <FormField
          label="회사로고"
          required={isEdit}
          errorMessage={errors.logoUrls}
        >
          <FileField
            label="회사로고"
            type="LOGO_IMAGE"
            urls={values.logoUrls}
            onUploadingChange={setUploadingOf("logoUrls")}
            onChange={setFiles("logoUrls")}
          />
          {values.logoUrls[0] && (
            <Image
              src={toFileUrl(values.logoUrls[0])}
              alt="회사로고 미리보기"
              width={120}
              height={120}
              $radius={8}
              $fit="contain"
            />
          )}
        </FormField>
        <FormField label="파일첨부" errorMessage={errors.attachmentUrls}>
          <FileField
            label="파일첨부"
            multiple
            urls={values.attachmentUrls}
            onUploadingChange={setUploadingOf("attachmentUrls")}
            onChange={setFiles("attachmentUrls")}
          />
        </FormField>
      </FormSection>

      {isAddressOpen && (
        <AddressSearch
          onSelect={({ address, zipCode }) =>
            setValues(prev => ({ ...prev, address, zipCode }))
          }
          onClose={closeAddress}
        />
      )}
    </FormPage>
  );
};
