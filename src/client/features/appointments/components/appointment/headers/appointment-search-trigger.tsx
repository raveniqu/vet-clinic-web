import { Search } from "lucide-react";
import { BUTTON_TRANSLUCENT_STYLE } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function AppointmentSearchTrigger() {
	return (
		<Button variant="ghost" className={BUTTON_TRANSLUCENT_STYLE} size="icon">
			<Search />
		</Button>
	);
}
