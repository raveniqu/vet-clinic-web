import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { ChevronRight, Clock, Mars, Venus, VenusAndMars } from "lucide-react";
import { usePetsDataMock } from "#/client/features/pets/hooks/use-pets-data.mock";
import { getSpeciesBadgeToneClass } from "#/client/features/pets/models/pet-display.model";
import {
	GhostBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { formatPetAge } from "#/client/shared/helpers/formatters";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function PetsCardView() {
	const { petsDataMock } = usePetsDataMock();

	return (
		<ItemGroup className="col-span-full">
			{petsDataMock.map((item) => (
				<Item key={item.petId} variant="outline" className="items-start gap-4">
					<ItemMedia
						variant="icon"
						className={cn(
							"size-12 rounded-xl",
							getSpeciesBadgeToneClass(item.speciesGroup),
						)}
					>
						<AppSpeciesIcon
							code={item.speciesCode}
							className="size-6 stroke-1"
							aria-hidden="true"
						/>
					</ItemMedia>
					<ItemContent className="gap-2">
						<ItemTitle className="text-base">
							<Link
								to="/pets/$petId"
								params={{ petId: String(item.petId) }}
								className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
							>
								{item.petName}
							</Link>
							{item.sex === "MALE" ? (
								<Mars className="size-3 stroke-info" aria-hidden="true" />
							) : null}
							{item.sex === "FEMALE" ? (
								<Venus
									className="size-3 stroke-destructive"
									aria-hidden="true"
								/>
							) : null}
							{item.sex === "UNKNOWN" ? (
								<VenusAndMars
									className="size-3 stroke-muted-foreground"
									aria-hidden="true"
								/>
							) : null}
						</ItemTitle>
						<ItemDescription className="flex flex-col gap-2">
							<span>
								ประเภท: <strong>{item.speciesName}</strong>
							</span>
							<span>
								พันธ์: <strong>{item.breedName}</strong>
							</span>
							<span>
								อายุ:{" "}
								<strong>
									{formatPetAge(item.dateOfBirth, item.birthDateIsEstimated)}
								</strong>
							</span>
						</ItemDescription>
						<ItemDescription className="mt-2 p-px">
							<WarningBadge>
								<Clock aria-hidden="true" />
								<span>นัดวัคซีน: </span>
								<span>รอเชื่อม API</span>
							</WarningBadge>
						</ItemDescription>
					</ItemContent>
					<ItemActions className="flex flex-col items-end gap-2">
						{item.reproductiveStatus === "INTACT" ? (
							<NegativeBadge>ยังไม่ทำหมัน</NegativeBadge>
						) : null}
						{item.reproductiveStatus === "NEUTERED" ? (
							<SuccessBadge>ทำหมันแล้ว</SuccessBadge>
						) : null}
						{item.reproductiveStatus === "UNKNOWN" ? (
							<GhostBadge>ยังไม่ทราบ</GhostBadge>
						) : null}
						<AppButtonLink
							to="/pets/$petId"
							params={{ petId: String(item.petId) }}
							variant="outline"
							size="sm"
						>
							<span>ดูข้อมูล</span>
							<ChevronRight data-icon="inline-end" aria-hidden="true" />
						</AppButtonLink>
					</ItemActions>
				</Item>
			))}
		</ItemGroup>
	);
}
