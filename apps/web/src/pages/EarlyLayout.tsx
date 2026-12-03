import { Outlet } from "react-router-dom";
import { PageShell } from "../components/PageChrome.tsx";
import { useLocale } from "../i18n.tsx";

export default function EarlyLayout() {
  const { t } = useLocale();
  return (
    <PageShell kicker="EARLY GAME" title={t.early}>
      <Outlet />
    </PageShell>
  );
}
