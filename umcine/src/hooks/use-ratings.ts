import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createRating,
  deleteRating,
  getMemberRatings,
  updateRating,
  type CreateRatingRequest,
  type UpdateRatingRequest,
} from "../api/ratings/ratings";
import { useAuthStore } from "../stores/auth-store";
import { getMemberIdFromToken } from "../utils/auth/get-member-id";

export const ratingKeys = {
  member: (memberId: number | null) => ["ratings", "member", memberId] as const,
};

export function useMyMemberId() {
  return useAuthStore((state) => getMemberIdFromToken(state.accessToken));
}

export function useMyRatingsQuery() {
  const memberId = useMyMemberId();
  return useQuery({
    queryKey: ratingKeys.member(memberId),
    queryFn: () => getMemberRatings(memberId!),
    enabled: memberId !== null,
  });
}

// 등록/수정/삭제 모두 성공하면 내 평점 목록을 다시 받아서 상세·마이페이지에 같이 반영돼요.
function useInvalidateMyRatings() {
  const queryClient = useQueryClient();
  const memberId = useMyMemberId();
  return () => queryClient.invalidateQueries({ queryKey: ratingKeys.member(memberId) });
}

export function useCreateRatingMutation() {
  const invalidate = useInvalidateMyRatings();
  return useMutation({
    mutationFn: (body: CreateRatingRequest) => createRating(body),
    onSuccess: () => {
      invalidate();
      alert("평점을 저장했어요.");
    },
    onError: () => alert("평점 저장에 실패했어요. 다시 시도해 주세요."),
  });
}

export function useUpdateRatingMutation() {
  const invalidate = useInvalidateMyRatings();
  return useMutation({
    mutationFn: ({ ratingId, body }: { ratingId: number; body: UpdateRatingRequest }) =>
      updateRating(ratingId, body),
    onSuccess: () => {
      invalidate();
      alert("평점을 수정했어요.");
    },
    onError: () => alert("평점 수정에 실패했어요. 다시 시도해 주세요."),
  });
}

export function useDeleteRatingMutation() {
  const invalidate = useInvalidateMyRatings();
  return useMutation({
    mutationFn: (ratingId: number) => deleteRating(ratingId),
    onSuccess: () => {
      invalidate();
      alert("평점을 삭제했어요.");
    },
    onError: () => alert("평점 삭제에 실패했어요. 다시 시도해 주세요."),
  });
}
