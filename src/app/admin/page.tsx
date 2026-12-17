import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminDashboard } from "./dashboard";

export const instant = false;

export default async function AdminPage() {
  if (!process.env.MONGODB_URI) redirect("/");

  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/");

  return <AdminDashboard />;
}
