import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { signup } from "../api/members/signup";
import { useAuthStore } from "../stores/auth-store";

export function useSignupMutation() {
  const router = useRouter();
  return useMutation({ mutationFn: signup,
    onSuccess: (response) => {
      useAuthStore.getState().rememberMember(response.result.email, response.result.memberId);
      alert(response.message);
      router.push("/login");
    },
    onError: () => alert("회원가입에 실패했어요. 다시 시도해 주세요."),
  });
}
