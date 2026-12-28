import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useMemo } from "react";
import { getAppointmentsBoardQuery } from "#/client/caches/appointments/queries/get-appointments-board.query";
import { getEmployeeRosterQuery } from "#/client/caches/employees/queries/get-employee-roster.query";
import { getQueueBoardQuery } from "#/client/caches/queues/queries/get-queue-board.query";
import { useReceptionSearchContext } from "#/client/features/reception-search/contexts/reception-search.context";
import type {
	ReceptionSearchHit,
	ReceptionSearchVetNameSource,
} from "#/client/features/reception-search/helpers/reception-search.helper";
import { searchReceptionAppointmentsAndQueues } from "#/client/features/reception-search/helpers/reception-search.helper";

export function useReceptionSearchDialog() {
	const navigate = useNavigate();
	const {
		isOpen,
		query,
		scope,
		activeIndex,
		searchInputRef,
		listContainerRef,
		closeSearch,
		setSearchOpen,
		setQuery,
		setScope,
		setActiveIndex,
		resetSearchState,
	} = useReceptionSearchContext();

	const appointmentsBoardQuery = useQuery(getAppointmentsBoardQuery());
	const queueBoardQuery = useQuery(getQueueBoardQuery());
	const employeeRosterQuery = useQuery(getEmployeeRosterQuery());

	const vets = useMemo<readonly ReceptionSearchVetNameSource[]>(() => {
		const rosterEmployees = employeeRosterQuery.data.employees;
		return rosterEmployees
			.filter(
				(emp) =>
					(emp.role === "VETERINARIAN" || emp.role === "CLINIC_OWNER") &&
					emp.deletedAt === null,
			)
			.map((emp) => ({
				employeeId: emp.employeeId,
				fullName: emp.fullName,
				shortName: emp.shortName,
			}));
	}, [employeeRosterQuery.data.employees]);

	const resultSet = useMemo(
		() =>
			searchReceptionAppointmentsAndQueues({
				query,
				scope,
				todayIso: appointmentsBoardQuery.data.referenceTodayIso,
				appointments: appointmentsBoardQuery.data.appointments,
				queueEntries: queueBoardQuery.data.queueEntries,
				vets,
			}),
		[
			appointmentsBoardQuery.data.appointments,
			appointmentsBoardQuery.data.referenceTodayIso,
			query,
			queueBoardQuery.data.queueEntries,
			scope,
			vets,
		],
	);

	const safeActiveIndex =
		resultSet.hits.length === 0
			? -1
			: Math.min(Math.max(activeIndex, 0), resultSet.hits.length - 1);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			setSearchOpen(nextOpen);
		},
		[setSearchOpen],
	);

	const handleQueryChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setQuery(event.target.value);
			setActiveIndex(0);
		},
		[setActiveIndex, setQuery],
	);

	const handleClearQuery = useCallback(() => {
		setQuery("");
		setActiveIndex(0);
		requestAnimationFrame(() => {
			searchInputRef.current?.focus();
		});
	}, [searchInputRef, setActiveIndex, setQuery]);

	const handleScopeChange = useCallback(
		(nextValue: unknown) => {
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
		},
		[searchInputRef, setActiveIndex, setScope],
	);

	const handleSelectHit = useCallback(
		(hit: ReceptionSearchHit) => {
			closeSearch();

			if (hit.kind === "APPOINTMENT") {
				void navigate({
					to: "/appointments",
					search: {
						date: hit.appointmentDate,
						range: "day",
						appointmentId: hit.appointmentId,
					},
				});
				return;
			}

			void navigate({
				to: "/queues",
				search: {
					queueId: hit.queueEntryId,
				},
			});
		},
		[closeSearch, navigate],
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
		[
			handleSelectHit,
			listContainerRef,
			resultSet.hits,
			safeActiveIndex,
			setActiveIndex,
		],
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
		resetSearchState,
		handleOpenChange,
		handleQueryChange,
		handleClearQuery,
		handleScopeChange,
		handleInputKeyDown,
		handleSelectHit,
	};
}
