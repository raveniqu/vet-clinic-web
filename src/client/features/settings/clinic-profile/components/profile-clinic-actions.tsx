import { Pencil, Save } from "lucide-react";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function ProfileClinicActions() {
	const isMobile = useIsMobile();
	return (
		<div className="mt-auto flex w-full items-center justify-end gap-2">
			<Button
				variant="ghost"
				size={isMobile ? "sm" : "default"}
				className={BUTTON_TRANSLUCENT_HOVER}
			>
				<Pencil />
				<span>แก้ไข</span>
			</Button>
			<Button size={isMobile ? "sm" : "default"}>
				<Save />
				<span>บันทึก</span>
			</Button>
		</div>
	);
}
