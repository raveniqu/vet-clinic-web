import { LayoutGrid, Pill, ShieldCheck, Syringe } from "lucide-react";
import { useEncounterVaccineCategoryBar } from "#/client/features/encounters/hooks/use-encounter-vaccine-category-bar";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import type { PreventiveCategoryFilter } from "#/client/shared/helpers/clinical-vaccine-display.helper";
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
	const { activeCategory, setActiveCategory, categoryOptions } =
		useEncounterVaccineCategoryBar();

	return (
		<div className="flex flex-wrap items-center justify-between gap-4">
			<div className="flex flex-col gap-1">
				<h3 className="text-base font-semibold tracking-tight md:text-lg">
					สมุดวัคซีนและแผนการป้องกันโรค
				</h3>
				<p className="text-sm leading-relaxed text-muted-foreground">
					กรองดูแผนวัคซีน ถ่ายพยาธิ และโปรแกรมป้องกันปรสิตพร้อมประวัติการฉีดทั้งหมดของสัตว์เลี้ยง
				</p>
			</div>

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
				className="flex-wrap"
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
		</div>
	);
}
