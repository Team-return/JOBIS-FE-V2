export const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** 입력하는 대로 000-00-00000 형태로 하이픈을 넣는다 */
export const formatBusinessNumber = (value: string) => {
  const digits = onlyDigits(value).slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`;
};

/** 입력하는 대로 전화번호에 하이픈을 넣는다. 서울(02)만 지역번호가 두 자리다 */
export const formatPhone = (value: string) => {
  const digits = onlyDigits(value);
  const areaLength = digits.startsWith("02") ? 2 : 3;
  const local = digits.slice(areaLength, areaLength + 8);
  if (!local) return digits;

  const middleLength = local.length > 7 ? 4 : 3;
  return [
    digits.slice(0, areaLength),
    local.slice(0, middleLength),
    local.slice(middleLength)
  ]
    .filter(Boolean)
    .join("-");
};

/** 입력하는 대로 yyyy-mm-dd 형태로 하이픈을 넣는다 */
export const formatDateInput = (value: string) => {
  const digits = onlyDigits(value).slice(0, 8);
  return [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6)]
    .filter(Boolean)
    .join("-");
};

/** 입력하는 대로 hh:mm 형태로 콜론을 넣는다 */
export const formatTimeInput = (value: string) => {
  const digits = onlyDigits(value).slice(0, 4);
  return [digits.slice(0, 2), digits.slice(2)].filter(Boolean).join(":");
};

/** 정수부에 세 자리마다 쉼표를 넣는다. 소수점은 하나만 남긴다 */
export const formatMoney = (value: string) => {
  const [integer, ...decimals] = value.replace(/[^\d.]/g, "").split(".");
  const formatted = integer.replace(/\B(?=(\d{3})+$)/g, ",");
  return decimals.length > 0 ? `${formatted}.${decimals.join("")}` : formatted;
};

export const parseMoney = (value: string) => Number(value.replace(/,/g, ""));
