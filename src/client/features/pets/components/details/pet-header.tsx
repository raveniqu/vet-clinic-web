import {
	Dot,
	OctagonAlert,
	ShieldAlert,
	TriangleAlert,
	Undo2,
} from "lucide-react";
import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppDashboardActions,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_CLASSNAME,
} from "#/client/shared/components/app-link";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { PetHeaderActions } from "./pet-header-actions";

export function PetDetailsHeader() {
	const isMobile = useIsMobile();
	const {
		pet,
		speciesDisplayLabel,
		breedDisplayLabel,
		statusShortLabel,
		temperamentLabel,
		sexLabel,
		currentWeightLabel,
		ageLabel,
		reproductiveLabel,
	} = usePetGeneralInfoContext();

	return (
		<>
			{!isMobile ? (
				<AppButtonLink
					to="/pets"
					size="xs"
					variant="ghost"
					className={`w-fit ${BUTTON_TRANSLUCENT_CLASSNAME}`}
				>
					<Undo2 aria-hidden="true" />
					<span>กลับไปหน้าสัตว์เลี้ยง</span>
				</AppButtonLink>
			) : null}
			<AppDashboardHeader>
				<AppDashboardTitle
					asChild
					className="line-clamp-none flex min-w-0 flex-wrap items-center gap-2"
				>
					<h1 className="truncate py-2">{pet.petName}</h1>
					<GhostBadge className="font-mono tabular-nums">
						{pet.petCode}
					</GhostBadge>
					{pet.status === "DECEASED" || pet.status === "LOST" ? (
						<NegativeBadge>{statusShortLabel}</NegativeBadge>
					) : pet.status === "TRANSFERRED" ? (
						<WarningBadge>{statusShortLabel}</WarningBadge>
					) : pet.status === "INACTIVE" ? (
						<GhostBadge>{statusShortLabel}</GhostBadge>
					) : null}
					{pet.temperament === "NERVOUS" ? (
						<WarningBadge>
							<TriangleAlert aria-hidden="true" />
							<span>{temperamentLabel}</span>
						</WarningBadge>
					) : pet.temperament === "AGGRESSIVE" ? (
						<NegativeBadge>
							<ShieldAlert aria-hidden="true" />
							<span>{temperamentLabel}</span>
						</NegativeBadge>
					) : pet.temperament === "NEEDS_MUZZLE" ? (
						<NegativeBadge>
							<OctagonAlert aria-hidden="true" />
							<span>{temperamentLabel}</span>
						</NegativeBadge>
					) : null}
				</AppDashboardTitle>
				<AppDashboardDescription className="flex flex-wrap items-center">
					<span>{speciesDisplayLabel}</span>
					<Dot aria-hidden="true" />
					<span>{breedDisplayLabel}</span>
					<Dot aria-hidden="true" />
					<span>เพศ: {sexLabel}</span>
				</AppDashboardDescription>
				<AppDashboardDescription className="flex flex-wrap items-center gap-2 p-px">
					<InfoBadge className="tabular-nums">{currentWeightLabel}</InfoBadge>
					<GhostBadge className="tabular-nums">{ageLabel}</GhostBadge>
					{pet.isEstimatedDateOfBirth ? (
						<GhostBadge>อายุโดยประมาณ</GhostBadge>
					) : null}
					{pet.reproductiveStatus === "NEUTERED" ? (
						<SuccessBadge>{reproductiveLabel}</SuccessBadge>
					) : pet.reproductiveStatus === "INTACT" ? (
						<NegativeBadge>{reproductiveLabel}</NegativeBadge>
					) : (
						<GhostBadge>{reproductiveLabel}</GhostBadge>
					)}
				</AppDashboardDescription>
				<AppDashboardActions>
					<PetHeaderActions />
				</AppDashboardActions>
			</AppDashboardHeader>
		</>
	);
}
