import { verifySessionToken } from "@/src/presentation/http/session.helper";
import { ReactNode } from "react";
import { cookies } from "vinext/shims/headers";
import { redirect } from "vinext/shims/navigation-errors";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
    children,
}: Readonly<{ children: ReactNode }>) {
    const cookieStore = await cookies();
    const token = cookieStore.get("cms_session")?.value;
    const session = await verifySessionToken(token);

    if(!session) {
        redirect("/login");
    }

    return <>{children}</>
}