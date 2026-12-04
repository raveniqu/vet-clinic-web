import { cn } from "cn";
import { Cat, Clock, Dog, Egg, Mars, Venus, VenusAndMars } from "lucide-react";
import { usePetsDataMock } from "#/client/features/pets/hooks/use-pets-data.mock";
import {
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { formatPetAge } from "#/client/shared/helpers/formatters";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "#/client/shared/shadcn/components/ui/avatar";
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
					<ItemMedia variant="image" className="size-16">
						<Avatar className="size-24">
							<AvatarImage src={item.photo} />
							<AvatarFallback
								className={cn({
									"bg-success/10": item.speciesGroup === "CANINE",
									"bg-warning/10": item.speciesGroup === "FELINE",
								})}
							>
								{item.speciesGroup === "CANINE" ? (
									<Dog className="size-8 stroke-1" />
								) : null}
								{item.speciesGroup === "FELINE" ? (
									<Cat className="size-8 stroke-1" />
								) : null}
								{item.speciesGroup === "EXOTIC" ? (
									<Egg className="size-8 stroke-1" />
								) : null}
							</AvatarFallback>
						</Avatar>
					</ItemMedia>
					<ItemContent className="gap-2">
						<ItemTitle className="pr-1 text-base">
							<span>{item.petName}</span>
							{item.sex === "MALE" ? (
								<Mars className="size-3 stroke-info" />
							) : null}
							{item.sex === "FEMALE" ? (
								<Venus className="size-3 stroke-destructive" />
							) : null}
							{item.sex === "UNKNOWN" ? (
								<VenusAndMars className="size-3 stroke-muted-foreground" />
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
								<Clock />
								<span>นัดวัคซีน: </span>
								<span>รอเชื่อม API</span>
							</WarningBadge>
						</ItemDescription>
					</ItemContent>
					<ItemActions>
						{item.reproductiveStatus === "INTACT" ? (
							<NegativeBadge>ยังไม่ทำหมัน</NegativeBadge>
						) : null}
						{item.reproductiveStatus === "NEUTERED" ? (
							<SuccessBadge>ทำหมันแล้ว</SuccessBadge>
						) : null}
						{item.reproductiveStatus === "UNKNOWN" ? "ยังไม่ทราบ" : null}
					</ItemActions>
				</Item>
			))}
		</ItemGroup>
	);
}
