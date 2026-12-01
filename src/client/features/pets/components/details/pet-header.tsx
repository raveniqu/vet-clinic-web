import { Dot, Undo2 } from "lucide-react";
import { usePetDetailsHeaderMock } from "#/client/features/pets/hooks/use-pets-data.mock";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
} from "#/client/shared/components/app-badge";
import {
	AppDashboardActions,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { PetHeaderActions } from "./pet-header-actions";

export function PetDetailsHeader() {
	const isMobile = useIsMobile();
	const {
		petName,
		speciesName,
		breedName,
		sexLabel,
		weightLabel,
		ageLabel,
		reproductiveStatus,
		isDeceased,
	} = usePetDetailsHeaderMock();

	return (
		<>
			{!isMobile ? (
				<AppButtonLink to="/pets" size="xs" variant="outline" className="w-fit">
					<Undo2 aria-hidden="true" />
					<span>กลับไปหน้าสัตว์เลี้ยง</span>
				</AppButtonLink>
			) : null}
			<AppDashboardHeader>
				<AppDashboardTitle className="flex items-center gap-2">
					<span>{petName}</span>
					{isDeceased ? <NegativeBadge>เสียชีวิต</NegativeBadge> : null}
				</AppDashboardTitle>
				<AppDashboardDescription className="flex items-center">
					<span>{speciesName}</span>
					<Dot aria-hidden="true" />
					<span>{breedName}</span>
					<Dot aria-hidden="true" />
					<span>เพศ: {sexLabel}</span>
				</AppDashboardDescription>
				<AppDashboardDescription className="flex flex-wrap items-center gap-2 p-px">
					<InfoBadge className="tabular-nums">{weightLabel}</InfoBadge>
					<GhostBadge>{ageLabel}</GhostBadge>
					{reproductiveStatus === "NEUTERED" ? (
						<SuccessBadge>ทำหมันแล้ว</SuccessBadge>
					) : reproductiveStatus === "INTACT" ? (
						<NegativeBadge>ยังไม่ทำหมัน</NegativeBadge>
					) : (
						<GhostBadge>ไม่ทราบสถานะทำหมัน</GhostBadge>
					)}
				</AppDashboardDescription>
				<AppDashboardActions>
					<PetHeaderActions />
				</AppDashboardActions>
			</AppDashboardHeader>
		</>
	);
}
