import { cn } from "cn";
import { CheckCircle2, Clock, Stethoscope } from "lucide-react";
import { useQueueDetailTimeline } from "#/client/features/appointments/hooks/queue/use-queue-detail-timeline";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Item, ItemContent } from "#/client/shared/shadcn/components/ui/item";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function QueueDetailTimelineSection() {
	const isMobile = useIsMobile();
	const {
		timeline,
		isServiceStepActive,
		isOpdNavigationEnabled,
		opdDisabledTooltip,
	} = useQueueDetailTimeline();

	if (!timeline) {
		return null;
	}

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<Clock
						className="size-4 shrink-0 stroke-primary"
						aria-hidden="true"
					/>
					<span>ไทม์ไลน์และระยะเวลาคิว</span>
				</AppCardTitle>
				<AppCardDescription>
					บันทึกเวลารับบริการประจำวันที่ {timeline.queueDateLabel}
				</AppCardDescription>
				{isServiceStepActive ? (
					<AppCardAction>
						{isOpdNavigationEnabled ? (
							<AppButtonLink to="/encounters" size={isMobile ? "xs" : "sm"}>
								<Stethoscope />
								<span>เปิด OPD</span>
							</AppButtonLink>
						) : (
							<Tooltip>
								<TooltipTrigger
									render={
										<Button
											type="button"
											variant="outline"
											size={isMobile ? "xs" : "sm"}
											aria-disabled="true"
											className="cursor-not-allowed text-muted-foreground opacity-50 hover:bg-input/30 active:translate-y-0"
										>
											<Stethoscope aria-hidden="true" />
											<span>เปิด OPD</span>
										</Button>
									}
								/>
								<TooltipContent>{opdDisabledTooltip}</TooltipContent>
							</Tooltip>
						)}
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent className="gap-4">
				<div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
					<Item variant="muted" size="xs" className="gap-1 px-3 py-3">
						<ItemContent className="gap-1">
							<span className="text-xs text-muted-foreground">
								{timeline.waitMetricTitle}
							</span>
							<span className="text-sm font-semibold text-foreground tabular-nums">
								{timeline.waitLabel}
							</span>
						</ItemContent>
					</Item>

					<Item variant="muted" size="xs" className="gap-1 px-3 py-3">
						<ItemContent className="gap-1">
							<span className="text-xs text-muted-foreground">
								เวลาในห้องตรวจ
							</span>
							<span className="text-sm font-semibold text-foreground tabular-nums">
								{timeline.examDurationLabel ?? "ยังไม่เข้าห้องตรวจ"}
							</span>
						</ItemContent>
					</Item>

					<Item variant="muted" size="xs" className="gap-1 px-3 py-3">
						<ItemContent className="gap-1">
							<span className="text-xs text-muted-foreground">
								เวลารวมที่คลินิก
							</span>
							<span className="text-sm font-semibold text-foreground tabular-nums">
								{timeline.totalVisitLabel ?? "กำลังดำเนินการ"}
							</span>
						</ItemContent>
					</Item>
				</div>

				<div className="flex flex-col gap-2">
					{timeline.steps.map((step) => (
						<Item
							key={step.key}
							variant={step.isActive ? "outline" : "default"}
							size="xs"
							className="gap-3 px-3 py-2"
						>
							<ItemContent className="flex-row items-center justify-between gap-2">
								<span
									className={cn(
										"inline-flex items-center gap-2 text-sm",
										step.isCompleted
											? "font-medium text-foreground"
											: "text-muted-foreground",
									)}
								>
									<CheckCircle2
										className={cn(
											"size-4 shrink-0",
											step.isActive
												? "text-primary"
												: step.isCompleted
													? "text-success"
													: "text-muted-foreground",
										)}
										aria-hidden="true"
									/>
									<span>{step.label}</span>
								</span>
								<span className="font-mono text-xs text-muted-foreground tabular-nums">
									{step.timeLabel}
								</span>
							</ItemContent>
						</Item>
					))}
				</div>
			</AppCardContent>
		</AppCard>
	);
}
