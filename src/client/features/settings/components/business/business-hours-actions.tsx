import { FlagOff, Pencil } from "lucide-react";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function BusinessHoursActions() {
	return (
		<div className="flex items-center gap-4">
			<Button size="icon-sm" variant="ghost">
				<Pencil />
			</Button>
			<Button size="icon-sm" variant="ghost">
				<FlagOff />
			</Button>
		</div>
	);
}
