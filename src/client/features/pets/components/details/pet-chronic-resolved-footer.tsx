import { ChevronDown, ChevronRight } from "lucide-react";
import { usePetAllergyRecordsContext } from "#/client/features/pets/contexts/pet-allergy-records.context";
import { formatConditionStatusLabel } from "#/client/features/pets/helpers/pet-allergy-records.helper";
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

export function PetChronicResolvedFooter() {
	const { resolvedConditions, openConditionDetail } =
		usePetAllergyRecordsContext();

	if (resolvedConditions.length === 0) {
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
						โรคที่รักษาหายหรือสิ้นสุดแล้ว (
						<span className="tabular-nums">{resolvedConditions.length}</span>{" "}
						รายการ)
					</span>
					<ChevronDown
						data-icon="inline-end"
						aria-hidden="true"
						className="transition-transform duration-200 in-data-open:rotate-180 motion-reduce:transition-none"
					/>
				</CollapsibleTrigger>

				<CollapsibleContent className="pt-4">
					<ItemGroup className="gap-2">
						{resolvedConditions.map((condition) => (
							<Item
								key={condition.conditionId}
								variant="muted"
								size="sm"
								render={
									<button
										type="button"
										onClick={() => openConditionDetail(condition.conditionId)}
									/>
								}
								className="w-full cursor-pointer justify-between gap-4 text-left hover:bg-muted"
							>
								<ItemContent className="min-w-0 gap-2">
									<ItemTitle className="line-clamp-none flex-wrap gap-2 text-muted-foreground">
										<span>{condition.conditionName}</span>
										<GhostBadge>
											{formatConditionStatusLabel(condition.conditionStatus)}
										</GhostBadge>
									</ItemTitle>
									<ItemDescription className="line-clamp-2 leading-relaxed">
										{condition.resolvedReason ?? condition.managementNotes}
									</ItemDescription>
								</ItemContent>
								<ChevronRight
									className="size-4 shrink-0 text-muted-foreground"
									aria-hidden="true"
								/>
							</Item>
						))}
					</ItemGroup>
				</CollapsibleContent>
			</Collapsible>
		</AppCardFooter>
	);
}
