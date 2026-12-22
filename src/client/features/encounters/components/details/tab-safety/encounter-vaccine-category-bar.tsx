import {
	CalendarClock,
	LayoutGrid,
	Pill,
	Plus,
	ShieldCheck,
	Syringe,
} from "lucide-react";
import { useEncounterVaccineCategoryBar } from "#/client/features/encounters/hooks/use-encounter-vaccine-category-bar";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import type { PreventiveCategoryFilter } from "#/client/shared/helpers/clinical-vaccine-display.helper";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

function getCategoryIcon(category: PreventiveCategoryFilter) {
	switch (category) {
		case "VACCINE":
			return <Syringe className="size-4" aria-hidden="true" />;
		case "DEWORMING":
			return <Pill className="size-4" aria-hidden="true" />;
		case "PARASITE_CONTROL":
			return <ShieldCheck className="size-4" aria-hidden="true" />;
		default:
			return <LayoutGrid className="size-4" aria-hidden="true" />;
	}
}

export function EncounterVaccineCategoryBar() {
	const {
		activeCategory,
		setActiveCategory,
		categoryOptions,
		canPrepareVaccinePlan,
		canRecordVaccination,
		openVaccinePlanSheet,
		openOffPlanVaccineSheet,
	} = useEncounterVaccineCategoryBar();

	return (
		<div className="flex flex-wrap items-center justify-between gap-4">
			<ToggleGroup
				value={[activeCategory]}
				onValueChange={(nextValues) => {
					const matched = categoryOptions.find(
						(option) => option.value === nextValues[0],
					);
					if (matched) {
						setActiveCategory(matched.value);
					}
				}}
				variant="outline"
				className="flex-wrap justify-start"
			>
				{categoryOptions.map((option) => (
					<AppToggleGroupItem key={option.value} value={option.value}>
						{getCategoryIcon(option.value)}
						<span>{option.label}</span>
						<span className="text-xs tabular-nums opacity-75">
							({option.count})
						</span>
					</AppToggleGroupItem>
				))}
			</ToggleGroup>

			{canPrepareVaccinePlan || canRecordVaccination ? (
				<div className="flex flex-wrap items-center gap-2">
					{canPrepareVaccinePlan ? (
						<Button
							type="button"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openVaccinePlanSheet}
						>
							<CalendarClock data-icon="inline-start" aria-hidden="true" />
							<span>วางแผนล่วงหน้า</span>
						</Button>
					) : null}
					{canRecordVaccination ? (
						<Button type="button" onClick={openOffPlanVaccineSheet}>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>บันทึกการให้วัคซีน / ป้องกันโรค</span>
						</Button>
					) : null}
				</div>
			) : null}
		</div>
	);
}
