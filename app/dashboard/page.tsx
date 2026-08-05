import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import HireFlowDashboard from "@/components/HireFlowDashboard";
import {AUTH_COOKIE_NAME, verifyAuthToken} from "@/lib/auth";
import {getHireFlowCandidates} from "@/lib/google-sheets";

export const metadata = {
  title: "Candidate Dashboard | HireFlow AI",
  description: "A private sticky-note inspired candidate screening dashboard for HireFlow AI.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const session = await verifyAuthToken(cookieStore.get(AUTH_COOKIE_NAME)?.value);
  if (!session) redirect("/login");

  const {candidates, error, sheetUrl} = await getHireFlowCandidates();
  return <HireFlowDashboard candidates={candidates} dataError={error} sheetUrl={sheetUrl}/>;
}
