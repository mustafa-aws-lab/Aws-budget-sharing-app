import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getHouseholdRoute } from "@/lib/household-routing";

export default async function Home() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  redirect(await getHouseholdRoute(session.user.id));
}
