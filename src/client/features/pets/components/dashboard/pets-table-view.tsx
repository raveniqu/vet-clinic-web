import { Link } from "@tanstack/react-router";
import { Check, Clock, Copy, ExternalLink, Phone } from "lucide-react";
import { PetRowProvider } from "#/client/features/pets/contexts/pet-row.context";
import { usePetsTable } from "#/client/features/pets/hooks/use-pets-table";
import {
	getPetReproductiveBadgeVariant,
	getPetStatusBadgeVariant,
} from "#/client/features/pets/models/pets-table.model";
import {
	GhostBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppDataTable } from "#/client/shared/components/app-data-table";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { PetRowActions } from "./pet-row-actions";
import { PetsTableEmpty } from "./pets-table-empty";

const BADGE_COMPONENT_MAP = {
	success: SuccessBadge,
	negative: NegativeBadge,
	warning: WarningBadge,
	ghost: GhostBadge,
} as const;

export function PetsTableView() {
	const {
		table,
		isPending,
		isFetchingPlaceholder,
		getRowPresentation,
		copyPhone,
		isPhoneCopied,
	} = usePetsTable();

	return (
		<AppDataTable
			table={table}
			isLoading={isPending}
			isFetchingPlaceholder={isFetchingPlaceholder}
			horizontalScrollFade
			itemLabel="รายการสัตว์เลี้ยง"
			emptyState={<PetsTableEmpty />}
			renderCell={(cell) => {
				const pet = cell.row.original;
				const rowView = getRowPresentation(pet);

				if (cell.column.id === "pet") {
					return (
						<div className="flex min-w-0 flex-col gap-1">
							<Link
								to="/pets/$petId"
								params={{ petId: pet.petId.toString() }}
								className="inline-flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground transition-colors group-hover/row:text-primary focus-visible:underline focus-visible:outline-hidden"
							>
								<span className="truncate">{pet.petName}</span>
								<ExternalLink
									className="size-4 shrink-0 text-muted-foreground opacity-45 transition-opacity group-hover/row:text-primary group-hover/row:opacity-100"
									aria-hidden="true"
								/>
							</Link>
							<span className="font-mono text-xs text-muted-foreground tabular-nums">
								{pet.petCode}
							</span>
						</div>
					);
				}

				if (cell.column.id === "speciesBreed") {
					return (
						<span className="text-sm text-muted-foreground">
							{rowView.speciesBreedLabel}
						</span>
					);
				}

				if (cell.column.id === "age") {
					return (
						<span className="text-sm text-foreground tabular-nums">
							{rowView.ageLabel}
						</span>
					);
				}

				if (cell.column.id === "weight") {
					return (
						<span className="text-sm text-foreground tabular-nums">
							{rowView.weightLabel}
						</span>
					);
				}

				if (cell.column.id === "reproductiveStatus") {
					const ReproductiveBadge =
						BADGE_COMPONENT_MAP[
							getPetReproductiveBadgeVariant(pet.reproductiveStatus)
						];
					return (
						<ReproductiveBadge>{rowView.reproductiveLabel}</ReproductiveBadge>
					);
				}

				if (cell.column.id === "vaccineDue") {
					return (
						<WarningBadge>
							<Clock aria-hidden="true" />
							<span>รอเชื่อม API</span>
						</WarningBadge>
					);
				}

				if (cell.column.id === "status") {
					const StatusBadge =
						BADGE_COMPONENT_MAP[getPetStatusBadgeVariant(pet.status)];
					return <StatusBadge>{rowView.statusLabel}</StatusBadge>;
				}

				if (cell.column.id === "owner") {
					return (
						<Link
							to="/owners/$ownerId"
							params={{ ownerId: pet.owner.ownerId.toString() }}
							className="text-sm text-foreground underline-offset-4 hover:text-primary hover:underline"
						>
							{rowView.ownerDisplayName}
						</Link>
					);
				}

				if (cell.column.id === "ownerPhone") {
					const phoneCopied = isPhoneCopied(pet.petId);
					return (
						<div className="flex items-center gap-2">
							<Phone
								className="size-4 shrink-0 text-muted-foreground"
								aria-hidden="true"
							/>
							<span className="font-mono text-sm text-foreground tabular-nums">
								{rowView.ownerPhoneLabel}
							</span>
							<Button
								type="button"
								size="icon-xs"
								variant="ghost"
								className="text-muted-foreground opacity-75 transition-opacity group-hover/row:opacity-100 hover:text-foreground"
								aria-label={`คัดลอกเบอร์โทรศัพท์ของ ${rowView.ownerDisplayName}`}
								onClick={() => void copyPhone(pet.petId, pet.owner.phoneNumber)}
							>
								{phoneCopied ? (
									<Check className="text-primary" aria-hidden="true" />
								) : (
									<Copy aria-hidden="true" />
								)}
							</Button>
						</div>
					);
				}

				if (cell.column.id === "createdAt") {
					return (
						<span className="text-xs text-muted-foreground tabular-nums">
							{rowView.createdAtLabel}
						</span>
					);
				}

				if (cell.column.id === "actions") {
					return (
						<PetRowProvider pet={pet}>
							<PetRowActions />
						</PetRowProvider>
					);
				}

				return <table.FlexRender cell={cell} />;
			}}
		/>
	);
}
