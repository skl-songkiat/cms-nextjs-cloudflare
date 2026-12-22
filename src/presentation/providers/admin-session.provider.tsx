'use client'

import { AuthTokenPayload } from "@/src/domain/user/user.ports"
import { createContext, useContext, type ReactNode } from "react";

export type ClientSession = Pick<AuthTokenPayload, "sub" | "email" | "role">;

const AdminSessionContent = createContext<ClientSession | null>(null);

export function AdminSessionProvider({
    session,
    children,
}: {
    session: ClientSession;
    children: ReactNode;
}) {
    return (
        <AdminSessionContent.Provider value={session}>
            {children}
        </AdminSessionContent.Provider>
    )
}

export function useAdminSession(): ClientSession {
    const session = useContext(AdminSessionContent);
    if (!session) {
        throw new Error("useAdminSession must be used within AdminSessionProvider.");
    }
    return session;
}