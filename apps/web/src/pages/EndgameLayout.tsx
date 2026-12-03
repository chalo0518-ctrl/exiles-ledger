import { Outlet, useMatch } from "react-router-dom";
import { PageShell } from "../components/PageChrome.tsx";
import { useLocale } from "../i18n.tsx";

export default function EndgameLayout() {
  const { t } = useLocale();
  const crafting = useMatch("/endgame/crafting");
  if (crafting) return <Outlet />;
  return (
    <PageShell kicker="ENDGAME" title={t.endgame}>
      <Outlet />
    </PageShell>
  );
}
