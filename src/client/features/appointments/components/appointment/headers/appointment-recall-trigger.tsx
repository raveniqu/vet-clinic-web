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
	const { isMobile, totalActionable, overdueCount, handleOpenRecallSheet } =
		useAppointmentRecallTrigger();

	const tooltipLabel =
		overdueCount > 0
			? `ติดตามผลตรวจ & วัคซีน (ค้าง ${totalActionable} รายการ, เกินกำหนด ${overdueCount} รายการ)`
			: `ติดตามผลตรวจ & วัคซีน (ค้าง ${totalActionable} รายการ)`;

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
