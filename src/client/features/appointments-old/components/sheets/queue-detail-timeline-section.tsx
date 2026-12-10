import { cn } from "cn";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { useQueueDetailTimelineSection } from "#/client/features/appointments-old/hooks/use-queue-detail-sections";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function QueueDetailTimelineSection() {
	const { isVisible, timeline } = useQueueDetailTimelineSection();

	if (!isVisible || !timeline) {
		return null;
	}

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<Clock aria-hidden="true" />
				<span>ไทม์ไลน์คิวและระยะเวลารอ</span>
			</AppFieldLegend>

			<dl className="grid grid-cols-1 gap-4 px-2 text-sm sm:grid-cols-3">
				<div className="flex flex-col gap-2">
					<dt className="text-muted-foreground">{timeline.waitMetricTitle}</dt>
					<dd className="text-sm font-semibold text-foreground tabular-nums">
						{timeline.waitLabel}
					</dd>
				</div>
				{timeline.examDurationLabel ? (
					<div className="flex flex-col gap-2">
						<dt className="text-muted-foreground">ระยะเวลาตรวจรักษา</dt>
						<dd className="text-sm font-semibold text-foreground tabular-nums">
							{timeline.examDurationLabel}
						</dd>
					</div>
				) : null}
				{timeline.totalVisitLabel ? (
					<div className="flex flex-col gap-2">
						<dt className="text-muted-foreground">รวมเวลาอยู่คลินิก</dt>
						<dd className="text-sm font-semibold text-foreground tabular-nums">
							{timeline.totalVisitLabel}
						</dd>
					</div>
				) : null}
			</dl>

			<Separator />

			<ol className="grid grid-cols-1 gap-4 px-2 sm:grid-cols-3">
				{timeline.steps.map((step) => (
					<li key={step.key} className="flex items-start gap-2">
						{step.isCompleted ? (
							<CheckCircle2
								className="mt-1 size-4 shrink-0 text-primary"
								aria-hidden="true"
							/>
						) : step.isActive ? (
							<Clock
								className="mt-1 size-4 shrink-0 text-info"
								aria-hidden="true"
							/>
						) : (
							<Circle
								className="mt-1 size-4 shrink-0 text-muted-foreground/50"
								aria-hidden="true"
							/>
						)}
						<div className="flex min-w-0 flex-col gap-2">
							<span
								className={cn(
									"text-sm leading-relaxed",
									step.isCompleted || step.isActive
										? "font-medium text-foreground"
										: "text-muted-foreground",
								)}
							>
								{step.label}
							</span>
							<time
								dateTime={step.iso ?? undefined}
								className="font-mono text-sm text-muted-foreground tabular-nums"
							>
								{step.timeLabel}
							</time>
						</div>
					</li>
				))}
			</ol>
		</AppFieldSet>
	);
}
