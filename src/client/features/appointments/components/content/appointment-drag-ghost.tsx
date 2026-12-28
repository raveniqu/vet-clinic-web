import { cn } from "cn";
import { useAppointmentDragGhost } from "#/client/features/appointments/hooks/appointment/use-appointment-drag-ghost";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Card } from "#/client/shared/shadcn/components/ui/card";

export function AppointmentDragGhost() {
	const ghost = useAppointmentDragGhost();
	if (!ghost.isVisible) return null;

	const {
		appointment,
		ghostPosition,
		typeMeta,
		previewTimeLabel,
		previewVetName,
		dropTargetPreview,
	} = ghost;

	return (
		<div
			className="pointer-events-none fixed z-50"
			style={{
				left: `${ghostPosition.x + 12}px`,
				top: `${ghostPosition.y - 16}px`,
			}}
			aria-hidden="true"
		>
			<Card size="sm" className="w-60 rounded-xl bg-card p-2 shadow-lg">
				<div className="flex items-stretch gap-2">
					<span
						className={cn("w-1 shrink-0 rounded-full", typeMeta.accentClass)}
					/>
					<div className="flex min-w-0 flex-1 flex-col gap-1">
						<div className="flex items-center gap-2">
							<AppSpeciesIcon
								code={appointment.speciesGroup}
								className="size-3 shrink-0 text-primary"
							/>
							<span className="truncate text-sm font-semibold text-foreground">
								{appointment.petName}
							</span>
						</div>
						{dropTargetPreview ? (
							<span
								className={cn(
									"truncate text-xs font-medium tabular-nums",
									dropTargetPreview.isValid
										? "text-primary"
										: "text-destructive",
								)}
							>
								{dropTargetPreview.isValid
									? `ย้ายไป ${previewTimeLabel} (${previewVetName})`
									: (dropTargetPreview.reason ?? "ไม่สามารถวางช่วงนี้ได้")}
							</span>
						) : (
							<span className="truncate text-xs text-muted-foreground">
								ลากไปยังช่องเวลาที่ต้องการ
							</span>
						)}
					</div>
				</div>
			</Card>
		</div>
	);
}
