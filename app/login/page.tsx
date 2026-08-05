import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import AdminLogin from "@/components/AdminLogin";
import {AUTH_COOKIE_NAME, verifyAuthToken} from "@/lib/auth";

export const metadata = {
  title: "Admin Sign In | HireFlow AI",
  description: "Private administrator access for the HireFlow AI candidate dashboard.",
};

export default async function LoginPage() {
  const cookieStore = await cookies();
  const session = await verifyAuthToken(cookieStore.get(AUTH_COOKIE_NAME)?.value);
  if (session) redirect("/dashboard");
  return <AdminLogin/>;
}
