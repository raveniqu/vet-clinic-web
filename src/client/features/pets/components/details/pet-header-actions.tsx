import { Edit, Trash2 } from "lucide-react";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function PetHeaderActions() {
	const isMobile = useIsMobile();

	return (
		<>
			<Button
				type="button"
				size={isMobile ? "icon-sm" : "sm"}
				variant="destructive"
			>
				<Trash2 aria-hidden="true" />
				<span className="sr-only md:not-sr-only">ลบข้อมูล</span>
			</Button>
			<Button
				type="button"
				size={isMobile ? "icon-sm" : "sm"}
				variant="ghost"
				className="border-0 shadow-md/10 inset-shadow-sm/10 dark:ring dark:ring-border"
			>
				<Edit aria-hidden="true" />
				<span className="sr-only md:not-sr-only">แก้ไขข้อมูล</span>
			</Button>
		</>
	);
}
