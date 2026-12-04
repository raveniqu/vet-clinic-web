import {
	AlertTriangle,
	Ban,
	CalendarCheck,
	Footprints,
	Siren,
} from "lucide-react";
import { useQueueToolbar } from "#/client/features/queue/hooks/use-queue-toolbar";
import type { QueueQuickFilterKey } from "#/client/features/queue/models/queue.model";
import type { QuickFilterIconMeta } from "#/client/shared/components/app-quick-filters";
import { AppQuickFilters } from "#/client/shared/components/app-quick-filters";

const QUEUE_QUICK_FILTER_ICONS: Partial<
	Record<QueueQuickFilterKey, QuickFilterIconMeta>
> = {
	EMERGENCY: { icon: Siren, className: "text-destructive" },
	URGENT: { icon: AlertTriangle, className: "text-warning" },
	APPOINTMENT: { icon: CalendarCheck, className: "text-info" },
	WALK_IN: { icon: Footprints, className: "text-primary" },
	SHOW_CANCELLED: { icon: Ban, className: "text-muted-foreground" },
};

export function QueueQuickFilters() {
	const { quickFiltersState } = useQueueToolbar();

	return (
		<AppQuickFilters
			{...quickFiltersState}
			iconMeta={QUEUE_QUICK_FILTER_ICONS}
			ariaLabel="ตัวกรองด่วนสำหรับคิวตรวจวันนี้"
			labelVisibility="always"
		/>
	);
}
