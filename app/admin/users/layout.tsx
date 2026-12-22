import { getCurrentSession } from "@/src/presentation/http/current-session.helper";
import { ReactNode } from "react";
import { redirect } from "vinext/shims/navigation";

export const dynamic = "force-dynamic";

export default async function AdminUsersLayout ({
    children,
}: Readonly<{ children: ReactNode }>) {
    const session = await getCurrentSession();
    
    if (!session) {
        redirect("/login");
    }

    if (session.role !== "ADMIN") {
        redirect("/admin");
    }

    return <>{children}</>
}