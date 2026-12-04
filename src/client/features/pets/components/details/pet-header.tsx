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
import { AppButtonLink } from "#/client/shared/components/app-link";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "#/client/shared/shadcn/components/ui/avatar";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { PetHeaderActions } from "./pet-header-actions";

export function PetDetailsHeader() {
	const isMobile = useIsMobile();
	const {
		pet,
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
				<AppButtonLink to="/pets" size="sm" variant="outline" className="w-fit">
					<Undo2 aria-hidden="true" />
					<span>กลับไปหน้าสัตว์เลี้ยง</span>
				</AppButtonLink>
			) : null}
			<AppDashboardHeader>
				<AppDashboardTitle
					asChild
					className="line-clamp-none flex min-w-0 items-center gap-4"
				>
					<Avatar className="size-12 shrink-0 sm:size-14">
						{pet.photoUrl ? (
							<AvatarImage
								src={pet.photoUrl}
								alt={`ภาพถ่ายของ ${pet.petName}`}
							/>
						) : null}
						<AvatarFallback>
							<AppSpeciesIcon
								code={pet.species.code}
								className="size-6 stroke-1"
							/>
						</AvatarFallback>
					</Avatar>
					<div className="flex min-w-0 flex-wrap items-center gap-2">
						<h1 className="truncate">{pet.petName}</h1>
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
					</div>
				</AppDashboardTitle>
				<AppDashboardDescription className="flex flex-wrap items-center">
					<span>{pet.species.nameTh}</span>
					<Dot aria-hidden="true" />
					<span>{pet.breed.breedName}</span>
					<Dot aria-hidden="true" />
					<span>เพศ: {sexLabel}</span>
				</AppDashboardDescription>
				<AppDashboardDescription className="flex flex-wrap items-center gap-2 p-px">
					<InfoBadge className="tabular-nums">{currentWeightLabel}</InfoBadge>
					<GhostBadge className="tabular-nums">{ageLabel}</GhostBadge>
					{pet.birthDateIsEstimated ? (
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
