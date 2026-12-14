import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { useDashboardSearchContext } from "#/client/features/appointments/contexts/dashboard-search.context";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import type {
	DashboardSearchHit,
	DashboardSearchScope,
} from "#/client/features/appointments/helpers/dashboard-search.helper";
import { searchClinicAppointmentsAndQueues } from "#/client/features/appointments/helpers/dashboard-search.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import { useQueueBoardData } from "#/client/features/appointments/hooks/queue/use-queues";

export function useDashboardSearchDialog() {
	const { isOpen, closeSearch, setSearchOpen } = useDashboardSearchContext();
	const { setSelectedMode, openAppointmentDateView } =
		useAppointmentsHeaderContext();
	const { todayIso, appointments, vets } = useAppointmentsBoardData();
	const { sortedQueueEntries } = useQueueBoardData();
	const { openAppointmentDetail } = useAppointmentOverlayContext();
	const { openQueueDetail } = useQueueOverlayContext();

	const [query, setQuery] = useState("");
	const [scope, setScope] = useState<DashboardSearchScope>("ALL");
	const [activeIndex, setActiveIndex] = useState(0);

	const searchInputRef = useRef<HTMLInputElement | null>(null);
	const listContainerRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (!isOpen) return;
		const frameId = requestAnimationFrame(() => {
			searchInputRef.current?.focus();
		});
		return () => cancelAnimationFrame(frameId);
	}, [isOpen]);

	const resultSet = useMemo(
		() =>
			searchClinicAppointmentsAndQueues({
				query,
				scope,
				todayIso,
				appointments,
				queueEntries: sortedQueueEntries,
				vets,
			}),
		[appointments, query, scope, sortedQueueEntries, todayIso, vets],
	);

	const safeActiveIndex =
		resultSet.hits.length === 0
			? -1
			: Math.min(Math.max(activeIndex, 0), resultSet.hits.length - 1);

	const resetLocalSearchState = useCallback(() => {
		setQuery("");
		setScope("ALL");
		setActiveIndex(0);
	}, []);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			setSearchOpen(nextOpen);
			if (!nextOpen) {
				resetLocalSearchState();
			}
		},
		[resetLocalSearchState, setSearchOpen],
	);

	const handleQueryChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setQuery(event.target.value);
			setActiveIndex(0);
		},
		[],
	);

	const handleClearQuery = useCallback(() => {
		setQuery("");
		setActiveIndex(0);
		requestAnimationFrame(() => {
			searchInputRef.current?.focus();
		});
	}, []);

	const handleScopeChange = useCallback((nextValue: unknown) => {
		if (
			nextValue === "ALL" ||
			nextValue === "APPOINTMENTS" ||
			nextValue === "QUEUES"
		) {
			setScope(nextValue);
			setActiveIndex(0);
			requestAnimationFrame(() => {
				searchInputRef.current?.focus();
			});
		}
	}, []);

	const handleSelectHit = useCallback(
		(hit: DashboardSearchHit) => {
			closeSearch();
			resetLocalSearchState();

			if (hit.kind === "APPOINTMENT") {
				openAppointmentDateView(hit.appointmentDate, "day");
				openAppointmentDetail(hit.appointmentId);
				return;
			}

			setSelectedMode("queue");
			openQueueDetail(hit.queueEntryId);
		},
		[
			closeSearch,
			openAppointmentDateView,
			openAppointmentDetail,
			openQueueDetail,
			resetLocalSearchState,
			setSelectedMode,
		],
	);

	const handleInputKeyDown = useCallback(
		(event: KeyboardEvent<HTMLInputElement>) => {
			const count = resultSet.hits.length;
			if (count === 0) return;

			if (event.key === "ArrowDown") {
				event.preventDefault();
				const nextIndex = (safeActiveIndex + 1) % count;
				setActiveIndex(nextIndex);
				listContainerRef.current
					?.querySelector<HTMLElement>(`[data-hit-index="${nextIndex}"]`)
					?.scrollIntoView({ block: "nearest" });
				return;
			}

			if (event.key === "ArrowUp") {
				event.preventDefault();
				const nextIndex = (safeActiveIndex - 1 + count) % count;
				setActiveIndex(nextIndex);
				listContainerRef.current
					?.querySelector<HTMLElement>(`[data-hit-index="${nextIndex}"]`)
					?.scrollIntoView({ block: "nearest" });
				return;
			}

			if (event.key === "Enter" && safeActiveIndex >= 0) {
				const selectedHit = resultSet.hits[safeActiveIndex];
				if (selectedHit) {
					event.preventDefault();
					handleSelectHit(selectedHit);
				}
			}
		},
		[handleSelectHit, resultSet.hits, safeActiveIndex],
	);

	return {
		isOpen,
		query,
		hasQuery: query.trim().length > 0,
		scope,
		counts: resultSet.counts,
		hits: resultSet.hits,
		totalMatchedCount: resultSet.totalMatchedCount,
		isFiltered: resultSet.isFiltered,
		safeActiveIndex,
		searchInputRef,
		listContainerRef,
		setActiveIndex,
		handleOpenChange,
		handleQueryChange,
		handleClearQuery,
		handleScopeChange,
		handleInputKeyDown,
		handleSelectHit,
	};
}
