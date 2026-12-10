import { Search } from "lucide-react";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function AppointmentSearchTrigger() {
	return (
		<Button
			variant="ghost"
			className={BUTTON_TRANSLUCENT_CLASSNAME}
			size="icon"
		>
			<Search />
		</Button>
	);
}
