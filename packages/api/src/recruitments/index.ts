import { useMutation, useQuery } from "@tanstack/react-query";
import type { MutationOptions } from "@/QueryProvider";
import type {
  CreateRecruitmentRequest,
  StudentRecruitmentListResponse,
  StudentRecruitmentListQueryParams,
  UpdateRecruitmentRequest,
  StudentRecruitmentCountResponse,
  RecruitmentCountQueryParams,
  RecruitmentDetailResponse,
  UpdateRecruitmentAreaRequest,
  CreateRecruitmentAreaRequest,
  TeacherRecruitmentListResponse,
  TeacherRecruitmentListQueryParams,
  TeacherRecruitmentNoPageQueryParams,
  UpdateRecruitmentStatusRequest,
  MyRecruitmentsResponse,
  MyRecentRecruitmentResponse,
  RecruitmentFileResponse,
  RecruitmentCountResponse,
  RecruitmentExistsResponse,
  TeacherManualRecruitmentListResponse,
  TeacherRecruitmentCountQueryParams,
  TeacherRecruitmentCountResponse
} from "./types";
import { createDomainApi } from "@/create-hook";
import { instance } from "@/instance";
import { recruitmentsKeys } from "./keys";

const DOMAIN = "/recruitments";
const { createQueryHook, createMutationHook, createIdMutationHook } =
  createDomainApi(DOMAIN);

export { recruitmentsKeys };
export type {
  CreateRecruitmentRequest,
  CreateRecruitmentAreaRequest,
  RecruitmentDetailResponse,
  UpdateRecruitmentRequest
};

export const useRecruitmentList = createQueryHook<
  StudentRecruitmentListQueryParams,
  StudentRecruitmentListResponse
>({
  path: "/student",
  queryKey: recruitmentsKeys.recruitmentList
});

export const useStudentRecruitmentCount = createQueryHook<
  Omit<StudentRecruitmentListQueryParams, "page">,
  StudentRecruitmentCountResponse
>({
  path: "/student/count",
  queryKey: recruitmentsKeys.studentRecruitmentCount
});

export const useRecruitmentCount = createQueryHook<
  RecruitmentCountQueryParams,
  RecruitmentCountResponse
>({
  path: "/count",
  queryKey: recruitmentsKeys.recruitmentCount
});

export const useRecruitmentDetail = createQueryHook<
  number,
  RecruitmentDetailResponse
>({
  path: recruitmentId => `/${recruitmentId}`,
  queryKey: recruitmentsKeys.recruitmentDetail
});

export const useTeacherRecruitmentList = createQueryHook<
  TeacherRecruitmentListQueryParams,
  TeacherRecruitmentListResponse
>({
  path: "/teacher",
  queryKey: recruitmentsKeys.teacherRecruitmentList
});

export const useTeacherRecruitmentCount = createQueryHook<
  TeacherRecruitmentCountQueryParams,
  TeacherRecruitmentCountResponse
>({
  path: "/teacher/count",
  queryKey: recruitmentsKeys.teacherRecruitmentCount
});

export const useTeacherRecruitmentListNoPage = createQueryHook<
  TeacherRecruitmentNoPageQueryParams,
  TeacherRecruitmentListResponse
>({
  path: "/teacher/no-page",
  queryKey: recruitmentsKeys.teacherRecruitmentListNoPage
});

export const useMyRecruitments = createQueryHook<void, MyRecruitmentsResponse>({
  path: "/my",
  queryKey: recruitmentsKeys.myRecruitments
});

export const useMyRecentRecruitment = createQueryHook<
  void,
  MyRecentRecruitmentResponse
>({
  path: "/my/recent",
  queryKey: recruitmentsKeys.myRecentRecruitment
});

export const useRecruitmentExists = createQueryHook<
  void,
  RecruitmentExistsResponse
>({
  path: "/exists",
  queryKey: recruitmentsKeys.recruitmentExists
});

export const useTeacherManualRecruitmentList = createQueryHook<
  void,
  TeacherManualRecruitmentListResponse
>({
  path: "/teacher/manual",
  queryKey: recruitmentsKeys.teacherManualRecruitmentList
});

export const useRecruitmentFileDownload = (
  options?: Parameters<
    typeof useQuery<void, RecruitmentFileResponse, number, readonly unknown[]>
  >[1]
) => {
  return useQuery({
    queryKey: recruitmentsKeys.recruitmentFileDownload(),
    queryFn: async () => {
      const { data } = await instance.get<RecruitmentFileResponse>(
        `${DOMAIN}/file`,
        {
          responseType: "blob"
        }
      );
      return data;
    },
    ...options
  });
};

export const useCreateRecruitment = createMutationHook<
  CreateRecruitmentRequest,
  void
>({
  path: "/",
  method: "post"
});

export const useUpdateRecruitment = createIdMutationHook<
  UpdateRecruitmentRequest,
  void
>({
  path: "/",
  method: "patch"
});

export const useDeleteRecruitment = createIdMutationHook<void, void>({
  path: "/",
  method: "delete"
});

// 한 모집의뢰서의 여러 모집분야를 이어서 저장하므로 id를 훅이 아니라 요청마다 받는다
export const useUpdateRecruitmentArea = (
  options?: MutationOptions<UpdateRecruitmentAreaRequest & { areaId: number }>
) =>
  useMutation({
    mutationFn: async ({
      areaId,
      ...body
    }: UpdateRecruitmentAreaRequest & { areaId: number }) => {
      await instance.patch(`${DOMAIN}/area/${areaId}`, body);
    },
    ...options
  });

export const useCreateRecruitmentArea = (
  recruitmentId: number,
  options?: MutationOptions<CreateRecruitmentAreaRequest>
) =>
  useMutation({
    mutationFn: async (body: CreateRecruitmentAreaRequest) => {
      await instance.post(`${DOMAIN}/${recruitmentId}/area`, body);
    },
    ...options
  });

export const useDeleteRecruitmentArea = (options?: MutationOptions<number>) =>
  useMutation({
    mutationFn: async (areaId: number) => {
      await instance.delete(`${DOMAIN}/area/${areaId}`);
    },
    ...options
  });

export const useUpdateRecruitmentStatus = createMutationHook<
  UpdateRecruitmentStatusRequest,
  void
>({
  path: "/status",
  method: "patch"
});
