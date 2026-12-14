import { cn } from "cn";
import { Check, ChevronDown, ChevronUp, Stethoscope } from "lucide-react";
import { useAppointmentNewAppointmentType } from "#/client/features/appointments/hooks/appointment/use-appointment-new-appointment-type";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function AppointmentNewAppointmentType() {
	const {
		hasDraft,
		frequentTypeOptions,
		otherTypeOptions,
		showOtherTypes,
		toggleOtherTypes,
		handleSelectType,
	} = useAppointmentNewAppointmentType();

	if (!hasDraft) return null;

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<Stethoscope />
				<span>ประเภทการนัดหมาย</span>
			</AppFieldLegend>

			<div className="flex flex-col gap-3">
				<div className="flex flex-wrap gap-2">
					{frequentTypeOptions.map((opt) => (
						<Button
							key={opt.type}
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => handleSelectType(opt.type)}
							className={`gap-2 ${opt.isSelected && BUTTON_TRANSLUCENT_IDLE}`}
						>
							{opt.isSelected ? (
								<Check className="size-3 stroke-primary" />
							) : (
								<span
									className={cn(
										"size-2 shrink-0 rounded-full",
										opt.badgeDotClass,
									)}
									aria-hidden="true"
								/>
							)}

							<span>{opt.label}</span>
						</Button>
					))}
				</div>

				<div className="flex flex-col gap-2">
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
								<span>ดูประเภทอื่น ({otherTypeOptions.length})</span>
							</>
						)}
					</Button>

					{showOtherTypes ? (
						<div className="flex flex-wrap gap-2">
							{otherTypeOptions.map((opt) => (
								<Button
									key={opt.type}
									type="button"
									variant="ghost"
									size="sm"
									onClick={() => handleSelectType(opt.type)}
									className={`gap-2 ${opt.isSelected && BUTTON_TRANSLUCENT_IDLE}`}
								>
									{opt.isSelected ? (
										<Check className="size-3 stroke-primary" />
									) : (
										<span
											className={cn(
												"size-2 shrink-0 rounded-full",
												opt.badgeDotClass,
											)}
											aria-hidden="true"
										/>
									)}

									<span>{opt.label}</span>
								</Button>
							))}
						</div>
					) : null}
				</div>
			</div>
		</AppFieldSet>
	);
}
