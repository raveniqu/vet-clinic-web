import type { ChangeEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";
import type { QuickSearchHit } from "#/client/features/appointments-old/models/appointments-quick-search.helpers";
import { searchAppointmentsAndQueues } from "#/client/features/appointments-old/models/appointments-quick-search.helpers";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useAppointmentsQuickSearch() {
	const isMobile = useIsMobile();
	const { todayIso, vets, appointments, setActiveTab, setSelectedDate } =
		useAppointmentsWorkspaceContext();
	const { queueEntries, openDetailSheet: openQueueDetailSheet } =
		useQueueBoardContext();
	const { openDetailSheet: openAppointmentDetailSheet } =
		useAppointmentsOverlaysContext();

	const [isOpen, setIsOpen] = useState(false);
	const [query, setQuery] = useState("");
	const searchInputRef = useRef<HTMLInputElement>(null);

	const resultSet = useMemo(
		() =>
			searchAppointmentsAndQueues({
				query,
				todayIso,
				appointments,
				queueEntries,
				vets,
			}),
		[appointments, query, queueEntries, todayIso, vets],
	);

	const handleOpenChange = useCallback((nextOpen: boolean) => {
		setIsOpen(nextOpen);
		if (nextOpen) {
			requestAnimationFrame(() => {
				searchInputRef.current?.focus();
			});
		}
	}, []);

	const handleQueryChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setQuery(event.target.value);
		},
		[],
	);

	const handleClearQuery = useCallback(() => {
		setQuery("");
		requestAnimationFrame(() => {
			searchInputRef.current?.focus();
		});
	}, []);

	const handleSelectHit = useCallback(
		(hit: QuickSearchHit) => {
			setIsOpen(false);
			if (hit.kind === "QUEUE") {
				setActiveTab("today");
				openQueueDetailSheet(hit.queueEntryId);
				return;
			}
			setSelectedDate(hit.appointmentDate);
			setActiveTab("calendar");
			openAppointmentDetailSheet(hit.appointmentId);
		},
		[
			openAppointmentDetailSheet,
			openQueueDetailSheet,
			setActiveTab,
			setSelectedDate,
		],
	);

	return {
		isMobile,
		isOpen,
		query,
		hasQuery: query.trim().length > 0,
		searchInputRef,
		hits: resultSet.hits,
		totalMatchedCount: resultSet.totalMatchedCount,
		isFiltered: resultSet.isFiltered,
		handleOpenChange,
		handleQueryChange,
		handleClearQuery,
		handleSelectHit,
	};
}
