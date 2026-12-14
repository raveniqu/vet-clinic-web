import { cn } from "cn";
import { useQueueSummaryHeaderProgressBar } from "#/client/features/appointments/hooks/queue/use-queue-summary-header-progress-bar";

export function QueueSummaryHeaderProgressBar() {
	const { activeTotalCount, proportionSegments } =
		useQueueSummaryHeaderProgressBar();

	return (
		<div
			aria-hidden="true"
			className={cn(
				"flex h-2 w-full gap-1 overflow-hidden rounded-full",
				activeTotalCount > 0 ? "bg-transparent" : "bg-muted",
			)}
		>
			{proportionSegments.map((segment) => (
				<span
					key={segment.key}
					style={{ flexGrow: segment.count }}
					className={cn(
						"h-full min-w-2 rounded-full transition-all duration-200 ease-out motion-reduce:transition-none",
						segment.barClassName,
					)}
				/>
			))}
		</div>
	);
}
