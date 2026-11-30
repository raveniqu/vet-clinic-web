import { Dot, Undo2 } from "lucide-react";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
} from "#/client/shared/components/app-badge";
import {
	AppDashboardActions,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { PetDetailsActions } from "./pet-details-actions";

export function PetDetailsHeader() {
	const isMobile = useIsMobile();

	return (
		<>
			{!isMobile ? (
				<AppButtonLink
					to="/pets"
					size="xs"
					variant="outline"
					className="w-fit"
				>
					<Undo2 aria-hidden="true" />
					<span>กลับไปหน้าสัตว์เลี้ยง</span>
				</AppButtonLink>
			) : null}
			<AppDashboardHeader>
				<AppDashboardTitle>มอคค่า</AppDashboardTitle>
				<AppDashboardDescription className="flex items-center">
					<span>สุนัข</span>
					<Dot />
					<span>โกลเด้น รีทรีฟเวอร์</span>
					<Dot />
					<span>เพศ: ผู้</span>
				</AppDashboardDescription>
				<AppDashboardDescription className="flex items-center gap-2 p-px">
					<InfoBadge>29.4 kg</InfoBadge>
					<GhostBadge>3 ปี 6 เดือน</GhostBadge>
					<NegativeBadge>ทำหมันแล้ว</NegativeBadge>
				</AppDashboardDescription>
				<AppDashboardActions>
					<PetDetailsActions />
				</AppDashboardActions>
			</AppDashboardHeader>
		</>
	);
}
