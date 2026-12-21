import { cookies } from "next/headers";
import { AuthProvider } from "@/lib/auth-context";
import { NationProvider } from "@/lib/nation-context";
import { CivitasApp } from "@/components/CivitasApp";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth-server";

export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const initialUser = verifySessionToken(token);

  return (
    <AuthProvider initialUser={initialUser}>
      <NationProvider>
        <CivitasApp />
      </NationProvider>
    </AuthProvider>
  );
}
