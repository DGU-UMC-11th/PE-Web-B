import { AuthLayout } from "@/components/layout/auth-layout";
import { LoginPage } from "@/screens/auth/login-page";

export default function Login() {
  return <AuthLayout guestOnly><LoginPage /></AuthLayout>;
}
