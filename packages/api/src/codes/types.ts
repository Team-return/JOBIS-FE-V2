import type { JobType } from "@/enum";

type CodeType = "JOB" | "TECH" | "BUSINESS_AREA";

export interface Code {
  code: number;
  keyword: string;
  /** 직무(JOB) 코드에만 들어 있다 */
  job_type?: JobType | null;
}

export interface CodeListResponse {
  codes: Code[];
}

export interface CreateCodeRequest {
  code_type: CodeType;
  job_type?: JobType;
  keyword: string;
}

export interface CreateCodeResponse {
  code_id: number;
}
