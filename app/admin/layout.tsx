import { getCurrentSession } from "@/src/presentation/http/current-session.helper";
import { verifySessionToken } from "@/src/presentation/http/session.helper";
import { AdminSessionProvider } from "@/src/presentation/providers/admin-session.provider";
import { ReactNode } from "react";
import { cookies } from "vinext/shims/headers";
import { redirect } from "vinext/shims/navigation-errors";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
    children,
}: Readonly<{ children: ReactNode }>) {
    const session = await getCurrentSession();

    if(!session) {
        redirect("/login");
    }

    return <AdminSessionProvider 
                session= {{ 
                    sub: session.sub, 
                    email: session.email, 
                    role: session.role}}>
                {children}
            </AdminSessionProvider>
}