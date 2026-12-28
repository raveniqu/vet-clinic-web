import { BellRing } from "lucide-react";
import { useAppointmentRecallTrigger } from "#/client/features/appointments/hooks/appointment/use-appointment-recall-trigger";
import {
	GhostBadge,
	NegativeBadge,
} from "#/client/shared/components/app-badge";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";

export function AppointmentRecallTrigger() {
	const {
		isMobile,
		isRecallEnabled,
		disabledTooltip,
		totalActionable,
		overdueCount,
		handleOpenRecallSheet,
	} = useAppointmentRecallTrigger();

	const tooltipLabel = !isRecallEnabled
		? disabledTooltip
		: overdueCount > 0
			? `ติดตามผลตรวจ & วัคซีน (ค้าง ${totalActionable} รายการ, เกินกำหนด ${overdueCount} รายการ)`
			: `ติดตามผลตรวจ & วัคซีน (ค้าง ${totalActionable} รายการ)`;

	if (!isRecallEnabled) {
		return (
			<Tooltip>
				<TooltipTrigger
					render={
						<Button
							type="button"
							variant="ghost"
							size={isMobile ? "icon-sm" : "default"}
							aria-disabled="true"
							aria-label={tooltipLabel}
							className="relative shrink-0 cursor-not-allowed text-muted-foreground opacity-50 hover:bg-transparent active:translate-y-0"
						>
							<BellRing className="size-4" aria-hidden="true" />
							<span className="sr-only md:not-sr-only">ติดตามผล &amp; วัคซีน</span>
						</Button>
					}
				/>
				<TooltipContent>{tooltipLabel}</TooltipContent>
			</Tooltip>
		);
	}

	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size={isMobile ? "icon-sm" : "default"}
						onClick={handleOpenRecallSheet}
						aria-label={tooltipLabel}
						className={`relative shrink-0 ${BUTTON_TRANSLUCENT_HOVER}`}
					>
						<BellRing className="size-4" aria-hidden="true" />
						<span className="sr-only md:not-sr-only">ติดตามผล &amp; วัคซีน</span>
						{overdueCount > 0 ? (
							<NegativeBadge
								className={
									isMobile
										? "absolute -top-1 -right-1 h-4 min-w-4 px-1 tabular-nums"
										: "tabular-nums"
								}
							>
								{overdueCount}
							</NegativeBadge>
						) : totalActionable > 0 ? (
							<GhostBadge className="hidden tabular-nums md:inline-flex">
								{totalActionable}
							</GhostBadge>
						) : null}
					</Button>
				}
			/>
			<TooltipContent>{tooltipLabel}</TooltipContent>
		</Tooltip>
	);
}
