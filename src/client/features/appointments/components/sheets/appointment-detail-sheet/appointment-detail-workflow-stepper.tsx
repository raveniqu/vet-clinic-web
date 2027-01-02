import { cn } from "cn";
import { Check, PhoneCall, UserX } from "lucide-react";
import { Fragment } from "react";
import type { NextActionButtonKind } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-stepper";
import { useAppointmentDetailStepper } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-stepper";
import { AppAlert } from "#/client/shared/components/app-alert";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

function renderActionIcon(kind: NextActionButtonKind) {
	switch (kind) {
		case "update-confirmation":
			return <PhoneCall aria-hidden="true" />;
		case "no-show":
			return <UserX aria-hidden="true" />;
	}
}

export function AppointmentDetailWorkflowStepper() {
	const {
		hasAppointment,
		isEditMode,
		steps,
		nextAction,
		isActionPending,
		triggerAction,
	} = useAppointmentDetailStepper();

	if (!hasAppointment || !nextAction || isEditMode) return null;

	const alertAction = nextAction.action;

	return (
		<div className="flex flex-col gap-3">
			{steps ? (
				<nav
					aria-label="ความคืบหน้านัดหมาย"
					className="flex flex-wrap items-center gap-2 rounded-xl bg-muted/40 px-3 py-2"
				>
					{steps.map((step, index) => (
						<Fragment key={step.key}>
							<div className="flex min-w-0 items-center gap-2">
								<span
									className={cn(
										"inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
										step.status === "done" &&
											"bg-primary text-primary-foreground",
										step.status === "current" && "bg-primary/15 text-primary",
										step.status === "upcoming" &&
											"bg-muted text-muted-foreground",
									)}
									aria-hidden="true"
								>
									{step.status === "done" ? (
										<Check className="size-3" />
									) : (
										step.stepNumber
									)}
								</span>
								<span
									className={cn(
										"truncate text-xs",
										step.status === "current"
											? "font-semibold text-foreground"
											: step.status === "done"
												? "font-medium text-foreground"
												: "text-muted-foreground",
									)}
								>
									{step.label}
								</span>
							</div>
							{index < steps.length - 1 ? (
								<Separator className="hidden min-w-2 flex-1 sm:block" />
							) : null}
						</Fragment>
					))}
				</nav>
			) : null}

			<AppAlert
				alertType="info"
				title={nextAction.title}
				description={nextAction.description}
				actionLayout="top-right"
				actions={
					alertAction ? (
						<Button
							type="button"
							variant={alertAction.variant}
							size="xs"
							disabled={isActionPending}
							onClick={() => triggerAction(alertAction.kind)}
							className={`shrink-0 ${BUTTON_TRANSLUCENT_HOVER}`}
						>
							{renderActionIcon(alertAction.kind)}
							<span>{alertAction.label}</span>
						</Button>
					) : undefined
				}
			/>
		</div>
	);
}
