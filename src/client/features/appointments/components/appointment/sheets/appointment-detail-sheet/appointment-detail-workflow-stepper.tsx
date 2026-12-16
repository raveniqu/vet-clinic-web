import { cn } from "cn";
import {
	ArrowRight,
	Bell,
	CalendarClock,
	CalendarPlus,
	Check,
	CheckCircle2,
	ClipboardCheck,
	ExternalLink,
	UserX,
} from "lucide-react";
import { Fragment } from "react";
import type { NextActionButtonKind } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-stepper";
import { useAppointmentDetailStepper } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-stepper";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

function renderActionIcon(kind: NextActionButtonKind | null) {
	switch (kind) {
		case "confirm":
			return <CheckCircle2 className="size-4" aria-hidden="true" />;
		case "check-in":
			return <ClipboardCheck className="size-4" aria-hidden="true" />;
		case "open-queue":
		case "open-rescheduled":
			return <ExternalLink className="size-4" aria-hidden="true" />;
		case "reschedule":
			return <CalendarClock className="size-4" aria-hidden="true" />;
		case "reminder":
			return <Bell className="size-4" aria-hidden="true" />;
		case "no-show":
			return <UserX className="size-4" aria-hidden="true" />;
		case "rebook":
			return <CalendarPlus className="size-4" aria-hidden="true" />;
		default:
			return <ArrowRight className="size-4" aria-hidden="true" />;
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

	return (
		<div className="flex flex-col gap-3">
			{steps ? (
				<nav
					aria-label="ความคืบหน้านัดหมาย"
					className="flex items-center gap-2 rounded-xl bg-muted/40 px-3 py-2"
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
								<Separator className="min-w-2 flex-1" />
							) : null}
						</Fragment>
					))}
				</nav>
			) : null}

			<Item
				variant={
					nextAction.tone === "negative"
						? "default"
						: nextAction.tone === "neutral"
							? "muted"
							: "default"
				}
				className={cn(
					"flex-col items-stretch gap-3 p-4 ring sm:flex-row sm:items-center",
					nextAction.tone === "warning" && "bg-warning/10 ring-warning/30",
					nextAction.tone === "info" && "bg-info/10 ring-info/30",
					nextAction.tone === "success" && "bg-success/10 ring-success/30",
					nextAction.tone === "negative" &&
						"bg-destructive/10 ring-destructive/30",
				)}
			>
				<ItemMedia variant="icon">
					{renderActionIcon(nextAction.primaryActionKind)}
				</ItemMedia>

				<ItemContent className="gap-1">
					<ItemTitle className="text-sm font-semibold text-foreground">
						{nextAction.title}
					</ItemTitle>
					<ItemDescription className="text-xs leading-relaxed text-muted-foreground">
						{nextAction.description}
					</ItemDescription>
					{nextAction.metaDescription ? (
						<ItemDescription className="text-xs leading-relaxed text-muted-foreground tabular-nums">
							{nextAction.metaDescription}
						</ItemDescription>
					) : null}
				</ItemContent>

				{nextAction.primaryActionKind && nextAction.primaryActionLabel ? (
					<ItemActions className="flex flex-wrap items-center gap-2">
						{nextAction.secondaryActionKind &&
						nextAction.secondaryActionLabel ? (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								disabled={isActionPending}
								onClick={() => {
									if (nextAction.secondaryActionKind) {
										triggerAction(nextAction.secondaryActionKind);
									}
								}}
								className={BUTTON_TRANSLUCENT_HOVER}
							>
								{renderActionIcon(nextAction.secondaryActionKind)}
								<span>{nextAction.secondaryActionLabel}</span>
							</Button>
						) : null}

						<Button
							type="button"
							variant="ghost"
							size="sm"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isActionPending}
							onClick={() => {
								if (nextAction.primaryActionKind) {
									triggerAction(nextAction.primaryActionKind);
								}
							}}
						>
							{renderActionIcon(nextAction.primaryActionKind)}
							<span>{nextAction.primaryActionLabel}</span>
						</Button>
					</ItemActions>
				) : null}
			</Item>
		</div>
	);
}
