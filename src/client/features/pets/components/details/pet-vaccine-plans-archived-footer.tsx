import { usePetVaccineBookContext } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import { AppCollapsibleArchivedFooter } from "#/client/shared/components/app-collapsible-archived-footer";
import {
	formatCategoryLabel,
	formatPlanUrgencyLabel,
	formatShortThaiDate,
} from "#/client/shared/helpers/clinical-vaccine-display.helper";

export function PetVaccinePlansArchivedFooter() {
	const { archivedPlans, referenceDate } = usePetVaccineBookContext();

	return (
		<AppCollapsibleArchivedFooter
			triggerPrefix="แสดงแผนที่เสร็จสิ้น ข้าม หรือยกเลิก"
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
