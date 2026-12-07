import { cn } from "cn";
import { ChevronRight, Dot, Search } from "lucide-react";
import { usePetSearchResultsMock } from "#/client/features/pets/hooks/use-pet-search-results.mock";
import {
	formatPetOwnerDisplayName,
	formatSpeciesDisplayLabel,
	getSpeciesBadgeToneClass,
	resolveSpeciesGroupFromCode,
} from "#/client/features/pets/models/pet-display.model";
import { InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_CLASSNAME,
} from "#/client/shared/components/app-link";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/client/shared/shadcn/components/ui/dialog";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { PetSearchInput } from "./pet-search-input";
import { PetsNotFound } from "./pets-not-found";

export function PetsSearchInfo() {
	const isMobile = useIsMobile();
	const { petSearchResultsMock } = usePetSearchResultsMock();

	return (
		<>
			{isMobile ? (
				<Dialog>
					<DialogTrigger
						render={
							<Button
								size="icon"
								variant="ghost"
								className={BUTTON_TRANSLUCENT_CLASSNAME}
							/>
						}
					>
						<Search />
					</DialogTrigger>
					<DialogContent>
						<DialogHeader>
							<DialogTitle>ค้นหาสัตว์เลี้ยง</DialogTitle>
							<DialogDescription>
								ค้นหารายการสัตว์เลี้ยงทั้งหมดในระบบ ด้วยรหัสหรือชื่อสัตว์เลี้ยง
							</DialogDescription>
						</DialogHeader>
						<PetSearchInput />
						<ItemGroup className="gap-2">
							{petSearchResultsMock.length !== 0 ? (
								petSearchResultsMock.map((item) => {
									const speciesGroup = resolveSpeciesGroupFromCode(
										item.speciesCode,
									);
									const ownerDisplayName = formatPetOwnerDisplayName(
										item.owner,
									);
									return (
										<Item key={item.petId} variant="outline" className="gap-4">
											<ItemMedia
												variant="icon"
												className={cn(
													"size-10 rounded-xl",
													getSpeciesBadgeToneClass(speciesGroup),
												)}
											>
												<AppSpeciesIcon
													code={item.speciesCode}
													className="size-5 stroke-1"
													aria-hidden="true"
												/>
											</ItemMedia>
											<ItemContent className="gap-2">
												<ItemTitle>
													{item.petName}
													<InfoBadge>{ownerDisplayName}</InfoBadge>
												</ItemTitle>
												<ItemDescription className="flex items-center">
													{formatSpeciesDisplayLabel(item.speciesCode)}
													<Dot aria-hidden="true" />
													{item.breedCode ?? "ไม่ระบุ"}
												</ItemDescription>
											</ItemContent>
											<ItemActions>
												<AppButtonLink
													to="/pets/$petId"
													params={{ petId: item.petId.toString() }}
													variant="ghost"
													size="icon-sm"
													aria-label={`ดูรายละเอียดของ ${item.petName}`}
												>
													<ChevronRight aria-hidden="true" />
												</AppButtonLink>
											</ItemActions>
										</Item>
									);
								})
							) : (
								<PetsNotFound />
							)}
						</ItemGroup>
					</DialogContent>
				</Dialog>
			) : (
				<PetSearchInput />
			)}
		</>
	);
}
