import {
  resetToken,
  setToken,
  useCompanyExists,
  useCompanyLogin
} from "@jobis/api";
import {
  Box,
  Button,
  Flex,
  Input,
  Surface,
  Text,
  useTheme,
  useToast
} from "@jobis/design-system";
import { useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  BUSINESS_NUMBER_REGEX,
  formatBusinessNumber,
  onlyDigits
} from "../../utils";

export const Login = () => {
  const { currentTheme: theme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();

  const [businessNumber, setBusinessNumber] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isVerified, setIsVerified] = useState(false);

  // 인증 버튼을 눌렀을 때만 조회한다. 없는 기업이면 404라 다시 시도하지 않는다
  const { refetch: checkCompany, isFetching: isChecking } = useCompanyExists(
    onlyDigits(businessNumber),
    { enabled: false, retry: false }
  );

  const { mutate: login, isPending: isLoggingIn } = useCompanyLogin({
    onSuccess: data => {
      setToken(data);
      toast.success("로그인에 성공하였습니다");
      navigate("/");
    },
    onError: status => {
      resetToken();
      toast.error(
        status === 404
          ? "존재하지 않는 기업입니다."
          : "로그인에 실패하였습니다. 잠시 후 다시 시도해주세요."
      );
    }
  });

  const handleChange = (value: string) => {
    // 조회하는 동안 번호가 바뀌면 다른 기업의 결과를 받게 되므로 입력을 막는다.
    // disabled로 막으면 포커스가 빠져 Enter로 이어서 로그인할 수 없다
    if (isChecking) return;
    setBusinessNumber(formatBusinessNumber(value));
    setErrorMessage("");
    // 인증한 뒤 번호를 고치면 다른 기업이므로 다시 인증받게 한다
    setIsVerified(false);
  };

  const handleVerify = async () => {
    if (isChecking) return;
    if (!businessNumber) {
      setErrorMessage("필수 입력 항목입니다.");
      return;
    }
    if (!BUSINESS_NUMBER_REGEX.test(businessNumber)) {
      setErrorMessage("유효한 사업자번호 형식이 아닙니다.");
      return;
    }

    const { data, error } = await checkCompany();
    if (error || !data) {
      toast.error(
        error === 404
          ? "존재하지 않는 기업입니다."
          : "기업을 확인하지 못했습니다. 잠시 후 다시 시도해주세요."
      );
      return;
    }

    if (data.exists) {
      setIsVerified(true);
      return;
    }

    toast.info("등록되지 않은 기업입니다.");
    const search = new URLSearchParams({
      "name": data.company_name,
      "business-number": businessNumber
    });
    navigate(`/company?${search}`);
  };

  const handleLogin = () => {
    if (!isVerified || isLoggingIn) return;
    login({ business_number: onlyDigits(businessNumber) });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    if (isVerified) handleLogin();
    else void handleVerify();
  };

  return (
    <Flex
      $direction="column"
      $align="center"
      $justify="center"
      style={{ minHeight: "100vh" }}
    >
      <Box width="400px">
        <Surface
          $radius="8px"
          $shadow
          $bg={theme.color.grayScale[10]}
          $padding="36px"
        >
          <Flex $direction="column" $gap="28px">
            <Text
              $size="h5"
              $weight="bold"
              $align="center"
              $color={theme.color.primary[20]}
            >
              사업자 인증
            </Text>
            <Flex $direction="column" $gap="8px">
              <Input
                $label="사업자번호"
                placeholder="사업자 번호를 입력해주세요"
                autoComplete="off"
                maxLength={12}
                value={businessNumber}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                $errorMessage={errorMessage}
              />
              <Button
                $variant="outline"
                disabled={isVerified || isChecking}
                onClick={() => void handleVerify()}
              >
                {isVerified ? "인증 완료" : "인증"}
              </Button>
            </Flex>
            <Button
              disabled={!isVerified}
              $progressing={isLoggingIn}
              onClick={handleLogin}
            >
              확인
            </Button>
          </Flex>
        </Surface>
      </Box>
    </Flex>
  );
};
