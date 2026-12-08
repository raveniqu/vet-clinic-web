import { cn } from "cn";
import {
	AlertCircle,
	ChevronRight,
	PawPrint,
	Plus,
	RotateCw,
} from "lucide-react";
import { useOwnerDetails } from "#/client/features/owners/hooks/use-owner-details";
import {
	formatPetStatusShortLabel,
	formatSpeciesDisplayLabel,
	getSpeciesBadgeToneClass,
	resolveSpeciesGroupFromCode,
} from "#/client/features/pets/models/pet-display.model";
import {
	formatPetWeightLabel,
	getPetStatusBadgeVariant,
} from "#/client/features/pets/models/pets-table.model";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_CLASSNAME,
} from "#/client/shared/components/app-link";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { formatPetAge } from "#/client/shared/helpers/formatters";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

const BADGE_COMPONENT_MAP = {
	success: SuccessBadge,
	negative: NegativeBadge,
	warning: WarningBadge,
	ghost: GhostBadge,
} as const;

export function OwnerPetsOwned() {
	const {
		owner,
		ownedPets,
		ownedPetsTotal,
		isLoadingOwnedPets,
		isOwnedPetsError,
		retryLoadOwnedPets,
		handleAddPetForOwner,
	} = useOwnerDetails();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<PawPrint className="size-4 text-primary" aria-hidden="true" />
					<span>สัตว์เลี้ยงในความดูแล</span>
				</AppCardTitle>
				<AppCardAction className="flex flex-wrap items-center justify-end gap-2">
					{!isLoadingOwnedPets && !isOwnedPetsError ? (
						<>
							<InfoBadge className="tabular-nums">
								{ownedPetsTotal.toLocaleString("th-TH")} ตัว
							</InfoBadge>
							{ownedPetsTotal > 0 ? (
								<AppButtonLink
									to="/pets"
									search={{ ownerId: owner.ownerId }}
									size="xs"
									variant="ghost"
									className={BUTTON_TRANSLUCENT_CLASSNAME}
								>
									<span>ดูในทะเบียน</span>
									<ChevronRight data-icon="inline-end" aria-hidden="true" />
								</AppButtonLink>
							) : null}
						</>
					) : null}
				</AppCardAction>
			</AppCardHeader>
			<AppCardContent>
				{isLoadingOwnedPets ? (
					<div className="flex flex-col gap-3">
						<Skeleton className="h-20 w-full rounded-xl" />
						<Skeleton className="h-20 w-full rounded-xl" />
					</div>
				) : isOwnedPetsError ? (
					<Empty className="py-10">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<AlertCircle aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle className="text-base">
								ไม่สามารถโหลดรายการสัตว์เลี้ยงได้
							</EmptyTitle>
							<EmptyDescription className="text-sm leading-relaxed">
								เกิดข้อผิดพลาดระหว่างเชื่อมต่อข้อมูล กรุณาลองใหม่อีกครั้ง
							</EmptyDescription>
						</EmptyHeader>
						<EmptyContent>
							<Button
								type="button"
								size="sm"
								variant="outline"
								onClick={retryLoadOwnedPets}
							>
								<RotateCw data-icon="inline-start" aria-hidden="true" />
								<span>ลองใหม่</span>
							</Button>
						</EmptyContent>
					</Empty>
				) : ownedPets.length === 0 ? (
					<Empty className="py-10">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<PawPrint aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle className="text-base">
								ยังไม่มีสัตว์เลี้ยงในความดูแล
							</EmptyTitle>
							<EmptyDescription className="text-sm leading-relaxed">
								เริ่มต้นด้วยการลงทะเบียนสัตว์เลี้ยงตัวแรกให้เจ้าของรายนี้
							</EmptyDescription>
						</EmptyHeader>
						<EmptyContent>
							<Button type="button" size="sm" onClick={handleAddPetForOwner}>
								<Plus data-icon="inline-start" aria-hidden="true" />
								<span>เพิ่มสัตว์เลี้ยง</span>
							</Button>
						</EmptyContent>
					</Empty>
				) : (
					<ItemGroup className="gap-3">
						{ownedPets.map((pet) => {
							const speciesGroup = resolveSpeciesGroupFromCode(pet.speciesCode);
							const StatusBadge =
								BADGE_COMPONENT_MAP[getPetStatusBadgeVariant(pet.status)];

							return (
								<Item
									key={pet.petId}
									variant="outline"
									className="items-center gap-4 p-4"
								>
									<ItemMedia
										variant="icon"
										className={cn(
											"size-11 rounded-xl",
											getSpeciesBadgeToneClass(speciesGroup),
										)}
									>
										<AppSpeciesIcon
											code={pet.speciesCode}
											className="size-6 stroke-1"
											aria-hidden="true"
										/>
									</ItemMedia>
									<ItemContent className="gap-1">
										<ItemTitle className="flex flex-wrap items-center gap-2 text-base">
											<span>{pet.petName}</span>
											<GhostBadge className="font-mono text-xs tabular-nums">
												{pet.petCode}
											</GhostBadge>
											<StatusBadge>
												{formatPetStatusShortLabel(pet.status)}
											</StatusBadge>
										</ItemTitle>
										<ItemDescription className="flex flex-wrap items-center gap-2 text-sm leading-relaxed">
											<span>
												{formatSpeciesDisplayLabel(pet.speciesCode)} (
												{pet.breedCode ?? "ไม่ระบุ"})
											</span>
											<span>·</span>
											<span className="tabular-nums">
												อายุ{" "}
												{formatPetAge(
													pet.dateOfBirth,
													pet.isEstimatedDateOfBirth,
													"—",
												)}
											</span>
											<span>·</span>
											<span className="tabular-nums">
												น้ำหนัก {formatPetWeightLabel(pet.latestWeightKg)}
											</span>
										</ItemDescription>
									</ItemContent>
									<ItemActions>
										<AppButtonLink
											to="/pets/$petId"
											params={{ petId: String(pet.petId) }}
											size="sm"
											variant="outline"
										>
											<span>ดูโปรไฟล์</span>
											<ChevronRight data-icon="inline-end" aria-hidden="true" />
										</AppButtonLink>
									</ItemActions>
								</Item>
							);
						})}
					</ItemGroup>
				)}
			</AppCardContent>
		</AppCard>
	);
}
