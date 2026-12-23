export const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** 입력하는 대로 000-00-00000 형태로 하이픈을 넣는다 */
export const formatBusinessNumber = (value: string) => {
  const digits = onlyDigits(value).slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`;
};
