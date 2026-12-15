import { useMemo } from "react";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { buildQueueTimelineView } from "#/client/features/appointments/helpers/queue/queue-time.helper";
import {
	APPOINTMENT_DOMAIN_CAPABILITIES,
	APPOINTMENT_DOMAIN_CAPABILITY_TOOLTIPS,
} from "#/client/features/appointments/models/appointment-domain-capabilities.model";
import { useQueueBoardData } from "./use-queues";

export function useQueueDetailTimeline() {
	const { selectedEntry } = useQueueDetailContext();
	const { simulatedNowIso } = useQueueBoardData();

	const timeline = useMemo(
		() =>
			selectedEntry
				? buildQueueTimelineView(selectedEntry, simulatedNowIso)
				: null,
		[selectedEntry, simulatedNowIso],
	);

	const isServiceStepActive = useMemo(
		() =>
			timeline?.steps.some((step) => step.key === "service" && step.isActive) ??
			false,
		[timeline],
	);

	return {
		timeline,
		isServiceStepActive,
		isOpdNavigationEnabled:
			APPOINTMENT_DOMAIN_CAPABILITIES.enableD03OpdNavigation,
		opdDisabledTooltip: APPOINTMENT_DOMAIN_CAPABILITY_TOOLTIPS.d03OpdNavigation,
	};
}
