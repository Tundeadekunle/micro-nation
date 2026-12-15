import { NationProvider } from "@/lib/nation-context";
import { CivitasApp } from "@/components/CivitasApp";

export default function HomePage() {
  return (
    <NationProvider>
      <CivitasApp />
    </NationProvider>
  );
}
