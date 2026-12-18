import { Save } from "lucide-react";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function ClinicServicesFormActions() {
	return (
		<Button className="ml-auto w-fit">
			<Save />
			<span>บันทึก</span>
		</Button>
	);
}
