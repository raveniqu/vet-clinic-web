import {
	Cat,
	ChevronRight,
	Dog,
	Dot,
	Egg,
	PawPrint,
	Plus,
	Search,
} from "lucide-react";
import { usePetFormShell } from "#/client/features/pets/hooks/use-pet-form-shell";
import { usePetSearchResultsMock } from "#/client/features/pets/hooks/use-pet-search-results.mock";
import { InfoBadge } from "#/client/shared/components/app-badge";
import { AppButtonLink } from "#/client/shared/components/app-link";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "#/client/shared/shadcn/components/ui/avatar";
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
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { PetSearchInput } from "../form/pet-search-input";

export function PetsSearchInfo() {
	const isMobile = useIsMobile();
	const { petSearchResultsMock } = usePetSearchResultsMock();
	const { openCreate } = usePetFormShell();

	return (
		<>
			{isMobile ? (
				<Dialog>
					<DialogTrigger
						render={
							<Button
								size="icon"
								variant="ghost"
								className="border-0 shadow-md/10 inset-shadow-sm/10 dark:ring dark:ring-border"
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
								petSearchResultsMock.map((item) => (
									<Item key={item.petId} variant="outline">
										<ItemMedia variant="image">
											<Avatar>
												<AvatarImage src={item.petAvatar} />
												<AvatarFallback>
													{item.speciesGroup === "CANINE" ? (
														<Dog className="size-4" />
													) : null}
													{item.speciesGroup === "FELINE" ? (
														<Cat className="size-4" />
													) : null}
													{item.speciesGroup === "EXOTIC" ? (
														<Egg className="size-4" />
													) : null}
												</AvatarFallback>
											</Avatar>
										</ItemMedia>
										<ItemContent>
											<ItemTitle>
												{item.petName}
												<InfoBadge>{item.ownerName}</InfoBadge>
											</ItemTitle>
											<ItemDescription className="flex">
												{item.speciesName}
												<Dot />
												{item.breedName}
											</ItemDescription>
										</ItemContent>
										<ItemActions>
											<AppButtonLink
												to="/pets/$petId"
												params={{ petId: item.petId.toString() }}
												variant="ghost"
												size="icon-sm"
											>
												<ChevronRight />
											</AppButtonLink>
										</ItemActions>
									</Item>
								))
							) : (
								<Empty>
									<EmptyHeader>
										<EmptyMedia variant="icon">
											<PawPrint />
										</EmptyMedia>
										<EmptyTitle>ไม่พบสัตว์เลี้ยง</EmptyTitle>
										<EmptyDescription>
											คำค้นหา "{`searchTerm`}" ไม่มีอยู่ในระบบ โปรดลองคำค้นหาอื่น
										</EmptyDescription>
									</EmptyHeader>
									<EmptyContent>
										<Button
											onClick={(event) => {
												event.currentTarget.blur();
												openCreate();
											}}
										>
											<Plus className="size-4" aria-hidden="true" />
											<span>สร้างสัตว์เลี้ยงใหม่</span>
										</Button>
									</EmptyContent>
								</Empty>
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
