import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import {
	formatCategoryLabel,
	formatPlanUrgencyLabel,
	formatShortThaiDate,
} from "#/client/shared/helpers/clinical-vaccine-display.helper";
import type { PetVaccinePlanDto } from "#/shared/schemas/pets/pet-responses.schema";

export function useEncounterVaccinePlansCard() {
	const navigate = useNavigate();
	const {
		capabilities,
		activePlans,
		archivedPlans,
		referenceDate,
		visibleOverdueCount,
		visibleDueCount,
		openVaccinePlanSheet,
		openFulfillPlanSheet,
		openSkipPlanDialog,
	} = useEncounterTabSafetyContext();

	const onViewLinkedAppointment = useCallback(
		(plan: PetVaccinePlanDto) => {
			if (!plan.linkedAppointment) return;
			void navigate({
				to: "/appointments",
				search: {
					date: plan.linkedAppointment.scheduledAt.slice(0, 10),
					mode: "appointment",
				},
			});
		},
		[navigate],
	);

	const archivedFooterItems = archivedPlans.map((plan) => ({
		key: plan.planId,
		title: plan.itemName,
		badges: [
			formatPlanUrgencyLabel(plan, referenceDate),
			formatCategoryLabel(plan.category),
		],
		description: `กำหนดเดิม ${formatShortThaiDate(plan.plannedDueDate)}${
			plan.skipOrCancelReason ? ` · เหตุผล: ${plan.skipOrCancelReason}` : ""
		}`,
	}));

	return {
		activePlans,
		archivedFooterItems,
		referenceDate,
		visibleOverdueCount,
		visibleDueCount,
		isPetDeceased: capabilities.isPetDeceased,
		canPrepareVaccinePlan: capabilities.canPrepareVaccinePlan,
		canRecordVaccination: capabilities.canRecordVaccination,
		canSkipVaccinePlan: capabilities.canSkipVaccinePlan,
		openVaccinePlanSheet,
		openFulfillPlanSheet,
		openSkipPlanDialog,
		onViewLinkedAppointment,
	};
}
