import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServiceCategoriesQuery } from "#/client/caches/core/queries/list-service-categories.query";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import {
	buildBookingPrefillFromRecallItem,
	mapFollowUpToRecallItem,
} from "#/client/features/appointments/helpers/appointment/appointment-recall.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";

export function useAppointmentFollowUpDeepLink() {
	const { mode, followUpId } = useSearch({ from: "/_private/appointments/" });
	const navigate = useNavigate({ from: "/appointments/" });
	const { todayIso, followUps, getVetShortName } = useAppointmentsBoardData();
	const serviceCatalogsQuery = useQuery(listServiceCatalogsQuery());
	const serviceCategoriesQuery = useQuery(listServiceCategoriesQuery());
	const { openCreateBooking } = useAppointmentOverlayContext();

	const handledFollowUpIdRef = useRef<number | null>(null);

	useEffect(() => {
		if (mode !== "appointment" || followUpId === undefined) {
			handledFollowUpIdRef.current = null;
			return;
		}
		if (handledFollowUpIdRef.current === followUpId) {
			return;
		}

		const target = followUps.find((item) => item.followUpId === followUpId);
		if (!target) {
			return;
		}

		handledFollowUpIdRef.current = followUpId;
		if (target.status === "PENDING") {
			const recallView = mapFollowUpToRecallItem(
				target,
				todayIso,
				getVetShortName,
			);
			const prefill = buildBookingPrefillFromRecallItem({
				item: recallView,
				todayIso,
				services: serviceCatalogsQuery.data,
				categories: serviceCategoriesQuery.data,
			});
			openCreateBooking(prefill);
		}

		void navigate({
			search: (prev) => ({
				...prev,
				followUpId: undefined,
			}),
			replace: true,
		});
	}, [
		followUpId,
		followUps,
		getVetShortName,
		mode,
		navigate,
		openCreateBooking,
		serviceCatalogsQuery.data,
		serviceCategoriesQuery.data,
		todayIso,
	]);
}
