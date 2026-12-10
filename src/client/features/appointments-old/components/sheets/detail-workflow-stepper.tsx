import { cn } from "cn";
import {
	ArrowRight,
	CalendarClock,
	Check,
	CheckCircle2,
	ClipboardCheck,
	ExternalLink,
	PhoneCall,
} from "lucide-react";
import { Fragment } from "react";
import { useDetailWorkflowStepper } from "#/client/features/appointments-old/hooks/use-detail-workflow-stepper";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function DetailWorkflowStepper() {
	const {
		hasAppointment,
		steps,
		nextStep,
		handleConfirmBooking,
		handleCheckIn,
		goToContactTab,
		goToRescheduleTab,
		handleGoToTodayQueue,
		handleOpenRescheduledTarget,
	} = useDetailWorkflowStepper();

	if (!hasAppointment || !nextStep) return null;

	return (
		<div className="flex flex-col gap-3 px-4 py-3 sm:px-6">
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
					nextStep.tone === "negative"
						? "outline"
						: nextStep.tone === "neutral"
							? "muted"
							: "outline"
				}
				className={cn(
					"gap-3 p-3 sm:p-4",
					nextStep.tone === "warning" &&
						"border-0 bg-warning/10 ring ring-warning/30",
					nextStep.tone === "info" &&
						"border-0 bg-primary/5 ring ring-primary/30",
					nextStep.tone === "success" &&
						"border-0 bg-success/10 ring ring-success/30",
					nextStep.tone === "negative" &&
						"border-0 bg-destructive/10 ring ring-destructive/30",
				)}
			>
				<ItemContent className="min-w-0 gap-1">
					<ItemTitle
						className={cn(
							"line-clamp-none text-sm font-semibold",
							nextStep.tone === "negative" && "text-destructive",
						)}
					>
						{nextStep.title}
					</ItemTitle>
					<ItemDescription className="line-clamp-none text-xs leading-relaxed sm:text-sm">
						{nextStep.description}
					</ItemDescription>
				</ItemContent>

				{nextStep.primaryActionKind !== "none" ||
				nextStep.showContactShortcut ||
				nextStep.showQuickCheckInShortcut ? (
					<ItemActions className="flex flex-wrap items-center gap-2">
						{nextStep.showContactShortcut ? (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={goToContactTab}
							>
								<PhoneCall data-icon="inline-start" aria-hidden="true" />
								<span>ติดต่อ / แจ้งเตือน</span>
							</Button>
						) : null}

						{nextStep.showQuickCheckInShortcut ? (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={handleCheckIn}
							>
								<ClipboardCheck data-icon="inline-start" aria-hidden="true" />
								<span>เช็คอินเลย</span>
							</Button>
						) : null}

						{nextStep.primaryActionKind === "confirm" &&
						nextStep.primaryActionLabel ? (
							<Button type="button" size="sm" onClick={handleConfirmBooking}>
								<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
								<span>{nextStep.primaryActionLabel}</span>
							</Button>
						) : null}

						{nextStep.primaryActionKind === "check-in" &&
						nextStep.primaryActionLabel ? (
							<Button type="button" size="sm" onClick={handleCheckIn}>
								<ClipboardCheck data-icon="inline-start" aria-hidden="true" />
								<span>{nextStep.primaryActionLabel}</span>
							</Button>
						) : null}

						{nextStep.primaryActionKind === "queue" &&
						nextStep.primaryActionLabel ? (
							<Button type="button" size="sm" onClick={handleGoToTodayQueue}>
								<ExternalLink data-icon="inline-start" aria-hidden="true" />
								<span>{nextStep.primaryActionLabel}</span>
							</Button>
						) : null}

						{nextStep.primaryActionKind === "reschedule" &&
						nextStep.primaryActionLabel ? (
							<Button type="button" size="sm" onClick={goToRescheduleTab}>
								<CalendarClock data-icon="inline-start" aria-hidden="true" />
								<span>{nextStep.primaryActionLabel}</span>
							</Button>
						) : null}

						{nextStep.primaryActionKind === "open-rescheduled" &&
						nextStep.primaryActionLabel ? (
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={handleOpenRescheduledTarget}
							>
								<ArrowRight data-icon="inline-start" aria-hidden="true" />
								<span>{nextStep.primaryActionLabel}</span>
							</Button>
						) : null}
					</ItemActions>
				) : null}
			</Item>
		</div>
	);
}
