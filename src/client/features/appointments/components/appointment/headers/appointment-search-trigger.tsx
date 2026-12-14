import { Search } from "lucide-react";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function AppointmentSearchTrigger() {
	const isMobile = useIsMobile();
	return (
		<Button
			variant="ghost"
			className={BUTTON_TRANSLUCENT_HOVER}
			size={isMobile ? "icon-sm" : "icon"}
		>
			<Search className="size-4 md:size-5" />
		</Button>
	);
}
