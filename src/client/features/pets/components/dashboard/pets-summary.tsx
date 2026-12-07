import { Cat, Dog, PawPrint, Syringe } from "lucide-react";
import { usePetsStatistics } from "#/client/features/pets/hooks/use-pets-statistics";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

export function PetsSummary() {
	const { totalPets, totalDogs, totalCats, isPending } = usePetsStatistics();

	const summary = [
		{
			title: "ทั้งหมด",
			value: totalPets.toLocaleString("th-TH"),
			icon: <PawPrint className="size-5" aria-hidden="true" />,
			iconColor: "bg-info/10 text-info",
			isPlaceholder: false,
		},
		{
			title: "สุนัข",
			value: totalDogs.toLocaleString("th-TH"),
			icon: <Dog className="size-5" aria-hidden="true" />,
			iconColor: "bg-warning/10 text-warning",
			isPlaceholder: false,
		},
		{
			title: "แมว",
			value: totalCats.toLocaleString("th-TH"),
			icon: <Cat className="size-5" aria-hidden="true" />,
			iconColor: "bg-success/10 text-success",
			isPlaceholder: false,
		},
		{
			title: "ถึงกำหนดวัคซีน",
			value: "รอเชื่อม API",
			icon: <Syringe className="size-5" aria-hidden="true" />,
			iconColor: "bg-destructive/10 text-destructive",
			isPlaceholder: true,
		},
	];

	return (
		<ItemGroup className="col-span-full grid grid-cols-2 gap-4 lg:grid-cols-4">
			{summary.map((item) => (
				<Item key={item.title} className={`${item.iconColor} gap-4`} size="sm">
					<ItemContent className="gap-2">
						<ItemDescription>{item.title}</ItemDescription>
						{isPending && !item.isPlaceholder ? (
							<Skeleton className="h-8 w-16 rounded-md" />
						) : item.isPlaceholder ? (
							<ItemTitle className="text-sm font-medium text-muted-foreground">
								{item.value}
							</ItemTitle>
						) : (
							<ItemTitle className="text-xl tabular-nums md:text-2xl">
								{item.value}
							</ItemTitle>
						)}
					</ItemContent>
					<ItemActions>
						<span className={`${item.iconColor} rounded-full p-2`}>
							{item.icon}
						</span>
					</ItemActions>
				</Item>
			))}
		</ItemGroup>
	);
}
