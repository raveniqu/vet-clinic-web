import { useEncountersScreen } from "#/client/features/encounters/hooks/use-encounters-screen";
import { EncountersCardView } from "./encounters-card-view";
import { EncountersTableView } from "./encounters-table-view";

export function EncountersWorklistView() {
	const { isMobile } = useEncountersScreen();

	return isMobile ? <EncountersCardView /> : <EncountersTableView />;
}
