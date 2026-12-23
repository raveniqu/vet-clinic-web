import { cn } from "cn";
import { ChevronDown, ChevronUp, Stethoscope } from "lucide-react";
import { useAppointmentNewAppointmentType } from "#/client/features/appointments/hooks/appointment/use-appointment-new-appointment-type";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppToggleGroup,
	AppToggleGroupItem,
} from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function AppointmentNewAppointmentType() {
	const {
		hasDraft,
		currentType,
		visibleTypeOptions,
		otherTypesCount,
		showOtherTypes,
		toggleOtherTypes,
		handleSelectType,
	} = useAppointmentNewAppointmentType();

	if (!hasDraft) return null;

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend id="appointment-new-type-legend">
				<Stethoscope aria-hidden="true" />
				<span>ประเภทการนัดหมาย</span>
			</AppFieldLegend>

			<div className="flex flex-col gap-3">
				<AppToggleGroup
					aria-labelledby="appointment-new-type-legend"
					value={currentType}
					onValueChange={handleSelectType}
				>
					{visibleTypeOptions.map((opt) => (
						<AppToggleGroupItem key={opt.type} value={opt.type}>
							<span
								className={cn(
									"size-2 shrink-0 rounded-full",
									opt.badgeDotClass,
								)}
								aria-hidden="true"
							/>
							<span>{opt.label}</span>
						</AppToggleGroupItem>
					))}
				</AppToggleGroup>

				<Button
					type="button"
					variant="ghost"
					size="xs"
					className="w-fit text-muted-foreground"
					onClick={toggleOtherTypes}
				>
					{showOtherTypes ? (
						<>
							<ChevronUp aria-hidden="true" />
							<span>ซ่อนประเภทอื่น</span>
						</>
					) : (
						<>
							<ChevronDown aria-hidden="true" />
							<span>ดูประเภทอื่น ({otherTypesCount})</span>
						</>
					)}
				</Button>
			</div>
		</AppFieldSet>
	);
}
