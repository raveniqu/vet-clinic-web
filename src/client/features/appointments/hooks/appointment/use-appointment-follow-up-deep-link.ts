import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useRef } from "react";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServiceCategoriesQuery } from "#/client/caches/core/queries/list-service-categories.query";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import {
	buildBookingPrefillFromRecallItem,
	mapFollowUpToRecallItem,
} from "#/client/features/appointments/helpers/appointment/appointment-recall.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import { flattenServiceCategoryTree } from "#/client/shared/helpers/service-category-tree.helper";

export function useAppointmentFollowUpDeepLink() {
	const { followUpId, appointmentId, date } = useSearch({
		from: "/_private/appointments/",
	});
	const navigate = useNavigate({ from: "/appointments/" });
	const { todayIso, followUps, appointments, getVetShortName } =
		useAppointmentsBoardData();
	const serviceCatalogsQuery = useQuery(listServiceCatalogsQuery());
	const serviceCategoriesQuery = useQuery(listServiceCategoriesQuery());
	const serviceCategories = useMemo(
		() => flattenServiceCategoryTree(serviceCategoriesQuery.data ?? []),
		[serviceCategoriesQuery.data],
	);
	const { openCreateBooking, openAppointmentDetail } =
		useAppointmentOverlayContext();

	const handledFollowUpIdRef = useRef<number | null>(null);
	const handledAppointmentIdRef = useRef<number | null>(null);

	useEffect(() => {
		if (followUpId === undefined) {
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
				services: serviceCatalogsQuery.data ?? [],
				categories: serviceCategories,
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
		navigate,
		openCreateBooking,
		serviceCatalogsQuery.data,
		serviceCategories,
		todayIso,
	]);

	useEffect(() => {
		if (appointmentId === undefined) {
			handledAppointmentIdRef.current = null;
			return;
		}
		if (handledAppointmentIdRef.current === appointmentId) {
			return;
		}

		const target = appointments.find(
			(item) => item.appointmentId === appointmentId,
		);
		handledAppointmentIdRef.current = appointmentId;

		if (target) {
			openAppointmentDetail(target.appointmentId);
		}

		void navigate({
			search: (prev) => ({
				...prev,
				date: !date && target ? target.appointmentDate : prev.date,
				appointmentId: undefined,
			}),
			replace: true,
		});
	}, [appointmentId, appointments, date, navigate, openAppointmentDetail]);
}
