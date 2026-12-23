import { useCallback, useEffect, useState } from "react";

type Errors<T> = Partial<Record<keyof T, string>>;

/** 항목마다 오류 문구를 돌려준다. 문제가 없으면 빈 문자열을 돌려준다 */
export type Validators<T> = {
  [K in keyof T]?: (value: T[K], values: T) => string;
};

const getErrors = <T extends object>(values: T, validators: Validators<T>) => {
  const errors: Errors<T> = {};
  (Object.keys(validators) as (keyof T)[]).forEach(key => {
    const message = validators[key]?.(values[key], values);
    if (message) errors[key] = message;
  });
  return errors;
};

const focusFirstError = () => {
  const target = document.querySelector<HTMLElement>(
    '[aria-invalid="true"], [data-form-error]'
  );
  target?.scrollIntoView({ block: "center" });
  target?.focus({ preventScroll: true });
};

/**
 * 폼 값과 검사를 한곳에서 다룬다. 저장을 한 번 누르기 전에는 오류를 보여 주지 않고,
 * 그 뒤로는 값이 바뀔 때마다 다시 검사한다
 */
export const useForm = <T extends object>(
  initialValues: T,
  validators: Validators<T>
) => {
  const [initial] = useState(initialValues);
  const [values, setValues] = useState(initial);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const setValue = useCallback(
    <K extends keyof T>(key: K, value: T[K]) =>
      setValues(prev => ({ ...prev, [key]: value })),
    []
  );

  const validate = () => {
    setIsSubmitted(true);
    const isValid = Object.keys(getErrors(values, validators)).length === 0;
    // 오류 문구가 그려진 뒤에 첫 번째 오류로 이동한다
    if (!isValid) requestAnimationFrame(focusFirstError);
    return isValid;
  };

  return {
    values,
    setValue,
    setValues,
    errors: isSubmitted ? getErrors(values, validators) : ({} as Errors<T>),
    isDirty: values !== initial,
    validate
  };
};

/** 작성하던 내용이 있을 때 새로고침하거나 창을 닫으면 브라우저가 한 번 더 묻게 한다 */
export const usePreventUnload = (enabled: boolean) => {
  useEffect(() => {
    if (!enabled) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // 크롬 구버전은 returnValue를 넣어야 묻는다
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [enabled]);
};
