import { verifySessionToken } from "@/src/presentation/http/session.helper";
import { ReactNode } from "react";
import { cookies } from "vinext/shims/headers";
import { redirect } from "vinext/shims/navigation";

export const dynamic = "force-dynamic";

export default async function AdminUsersLayout ({
    children,
}: Readonly<{ children: ReactNode }>) {
    const cookieStore = await cookies();
    const session = await verifySessionToken(cookieStore.get('cms_session')?.value);

    if (!session) {
        redirect("/login");
    }

    if (session.role !== "ADMIN") {
        redirect("/admin");
    }

    return <>{children}</>
}