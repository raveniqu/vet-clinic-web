import { ChevronDown } from "lucide-react";
import { usePetVaccineBookContext } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import {
	formatCategoryLabel,
	formatPlanUrgencyLabel,
	formatShortThaiDate,
} from "#/client/features/pets/helpers/pet-vaccine-book.helper";
import { GhostBadge } from "#/client/shared/components/app-badge";
import { AppCardFooter } from "#/client/shared/components/app-card";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/client/shared/shadcn/components/ui/collapsible";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function PetVaccinePlansArchivedFooter() {
	const { archivedPlans, referenceDate } = usePetVaccineBookContext();

	if (archivedPlans.length === 0) {
		return null;
	}

	return (
		<AppCardFooter className="flex-col items-stretch">
			<Collapsible className="w-full">
				<CollapsibleTrigger
					render={
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className="w-full justify-between px-1 text-muted-foreground hover:bg-transparent hover:text-foreground"
						/>
					}
				>
					<span>
						แสดงแผนที่ข้ามหรือยกเลิก (
						<span className="tabular-nums">{archivedPlans.length}</span> รายการ)
					</span>
					<ChevronDown
						data-icon="inline-end"
						aria-hidden="true"
						className="transition-transform duration-200 in-data-open:rotate-180 motion-reduce:transition-none"
					/>
				</CollapsibleTrigger>

				<CollapsibleContent className="pt-4">
					<ItemGroup className="gap-2">
						{archivedPlans.map((plan) => (
							<Item
								key={plan.planId}
								variant="muted"
								size="sm"
								className="gap-4"
							>
								<ItemContent className="min-w-0 gap-2">
									<ItemTitle className="line-clamp-none flex gap-2 text-muted-foreground">
										<span>{plan.itemName}</span>
										<GhostBadge>
											{formatPlanUrgencyLabel(plan, referenceDate)}
										</GhostBadge>
										<GhostBadge>
											{formatCategoryLabel(plan.category)}
										</GhostBadge>
									</ItemTitle>
									<ItemDescription className="leading-relaxed">
										กำหนดเดิม{" "}
										<time
											dateTime={plan.plannedDueDate}
											className="tabular-nums"
										>
											{formatShortThaiDate(plan.plannedDueDate)}
										</time>
										{plan.skipOrCancelReason
											? ` · เหตุผล: ${plan.skipOrCancelReason}`
											: ""}
									</ItemDescription>
								</ItemContent>
							</Item>
						))}
					</ItemGroup>
				</CollapsibleContent>
			</Collapsible>
		</AppCardFooter>
	);
}
