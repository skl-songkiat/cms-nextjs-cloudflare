import { cache } from "react";
import { cookies } from "vinext/shims/headers";
import { verifySessionToken } from "./session.helper";

export const getCurrentSession = cache(async () => {
    const cookieStore = await cookies();
    const token = cookieStore.get("cms_session")?.value;
    return verifySessionToken(token);
});