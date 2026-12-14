import { usePetVaccineBookContext } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import {
	formatCategoryLabel,
	formatPlanUrgencyLabel,
	formatShortThaiDate,
} from "#/client/features/pets/helpers/pet-vaccine-book.helper";
import { AppCollapsibleArchivedFooter } from "#/client/shared/components/app-collapsible-archived-footer";

export function PetVaccinePlansArchivedFooter() {
	const { archivedPlans, referenceDate } = usePetVaccineBookContext();

	return (
		<AppCollapsibleArchivedFooter
			triggerPrefix="แสดงแผนที่ข้ามหรือยกเลิก"
			items={archivedPlans.map((plan) => ({
				key: plan.planId,
				title: plan.itemName,
				badges: [
					formatPlanUrgencyLabel(plan, referenceDate),
					formatCategoryLabel(plan.category),
				],
				description: (
					<>
						กำหนดเดิม{" "}
						<time dateTime={plan.plannedDueDate} className="tabular-nums">
							{formatShortThaiDate(plan.plannedDueDate)}
						</time>
						{plan.skipOrCancelReason
							? ` · เหตุผล: ${plan.skipOrCancelReason}`
							: ""}
					</>
				),
			}))}
		/>
	);
}
