import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { licensesKeys } from "./keys";
import type { NationalLicenseListResponse } from "./types";

export { licensesKeys };

const NATIONAL_LICENSE_URL =
  "https://api.odcloud.kr/api/15037516/v1/uddi:a4572d6a-2f56-440d-b79b-d4259f202049";
const TOTAL_LICENSE_COUNT = 1972;

/**
 * 공공데이터포털의 국가자격 종목명. 같은 종목이 등급마다 있어 중복을 뺀다.
 * 외부 API라 토큰을 붙이는 instance를 쓰지 않는다
 */
export const useNationalLicenses = () =>
  useQuery({
    queryKey: licensesKeys.nationalLicenses(),
    queryFn: async () => {
      // 이미 인코딩된 키라 params로 넘기면 한 번 더 인코딩돼 거절된다
      const { data } = await axios.get<NationalLicenseListResponse>(
        `${NATIONAL_LICENSE_URL}?page=1&perPage=${TOTAL_LICENSE_COUNT}&serviceKey=${import.meta.env.LICENSE_SERVICE_KEY}`
      );
      return [...new Set(data.data.map(license => license.종목명))];
    },
    staleTime: Infinity
  });
