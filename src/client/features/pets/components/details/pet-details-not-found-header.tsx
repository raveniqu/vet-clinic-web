import { Plus, Undo2 } from "lucide-react";
import { usePetDetailsNotFound } from "#/client/features/pets/hooks/use-pet-details-not-found";
import { WarningBadge } from "#/client/shared/components/app-badge";
import {
	AppDashboardActions,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function PetDetailsNotFoundHeader() {
	const isMobile = useIsMobile();
	const { petIdLabel } = usePetDetailsNotFound();

	return (
		<>
			{!isMobile ? (
				<AppButtonLink
					to="/pets"
					size="xs"
					variant="ghost"
					className={`w-fit ${BUTTON_TRANSLUCENT_HOVER}`}
				>
					<Undo2 aria-hidden="true" />
					<span>กลับไปหน้าสัตว์เลี้ยง</span>
				</AppButtonLink>
			) : null}
			<AppDashboardHeader>
				<AppDashboardTitle className="flex flex-wrap items-center gap-2">
					<span>ไม่พบข้อมูลสัตว์เลี้ยง</span>
					<WarningBadge>404 ไม่พบข้อมูล</WarningBadge>
				</AppDashboardTitle>
				<AppDashboardDescription className="flex items-center gap-2">
					<span className="font-mono">ID: {petIdLabel}</span>
					<span>·</span>
					<span>ประวัติสัตว์เลี้ยง</span>
				</AppDashboardDescription>
				<AppDashboardActions>
					<AppButtonLink
						to="/pets"
						search={{ openAddNewForm: true }}
						size={isMobile ? "icon" : "default"}
						aria-label="ลงทะเบียนสัตว์ใหม่"
					>
						<Plus aria-hidden="true" />
						<span className="sr-only md:not-sr-only">ลงทะเบียนสัตว์ใหม่</span>
					</AppButtonLink>
				</AppDashboardActions>
			</AppDashboardHeader>
		</>
	);
}
