import { useTable } from "@tanstack/react-table";
import { useCallback, useMemo } from "react";
import { useAppointmentsListContext } from "#/client/features/appointments/contexts/appointments-list.context";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import {
	getAppointmentTypeLabel,
	getBookingChannelLabel,
	getBookingStatusMeta,
	getConfirmationStatusMeta,
} from "#/client/features/appointments/models/appointment-transitions.helpers";
import { APPOINTMENT_TYPE_VISUAL_MAP } from "#/client/features/appointments/models/appointments.model";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/models/appointments-calendar.helpers";
import {
	createAppColumnHelper,
	dataTableFeatures,
} from "#/client/shared/components/app-data-table";
import {
	formatPhoneNumber,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import type { AppointmentItemDto } from "#/shared/schemas/appointments.schema";

const appointmentColumnHelper = createAppColumnHelper<AppointmentItemDto>();

const appointmentTableColumns = appointmentColumnHelper.columns([
	appointmentColumnHelper.accessor("scheduledStartAt", {
		id: "schedule",
		header: "วัน-เวลานัด",
		enableSorting: true,
		enableHiding: false,
		meta: {
			headClassName: "min-w-44",
			sortLabels: {
				asc: "เวลานัดใกล้สุดก่อน — คลิกเพื่อสลับเป็นล่าสุดก่อน",
				desc: "เวลานัดล่าสุดก่อน — คลิกเพื่อสลับเป็นใกล้สุดก่อน",
				unsorted: "คลิกเพื่อเรียงตามวัน-เวลานัด",
			},
		},
	}),
	appointmentColumnHelper.accessor("petName", {
		id: "patient",
		header: "สัตว์เลี้ยง / เจ้าของ",
		enableSorting: true,
		enableHiding: false,
		meta: {
			headClassName: "min-w-52",
			sortLabels: {
				asc: "ชื่อสัตว์ ก–ฮ",
				desc: "ชื่อสัตว์ ฮ–ก",
				unsorted: "คลิกเพื่อเรียงตามชื่อสัตว์เลี้ยง",
			},
		},
	}),
	appointmentColumnHelper.display({
		id: "typeAndServices",
		header: "ประเภท & บริการ",
		enableSorting: false,
		meta: {
			headClassName: "min-w-52",
		},
	}),
	appointmentColumnHelper.accessor("veterinarianId", {
		id: "veterinarian",
		header: "สัตวแพทย์",
		enableSorting: true,
		meta: {
			headClassName: "min-w-40",
		},
	}),
	appointmentColumnHelper.display({
		id: "confirmation",
		header: "ยืนยันนัด / ช่องทาง",
		enableSorting: false,
		meta: {
			headClassName: "min-w-44",
		},
	}),
	appointmentColumnHelper.accessor("bookingStatus", {
		id: "status",
		header: "สถานะนัด",
		enableSorting: true,
		enableHiding: false,
		meta: {
			headClassName: "min-w-36",
		},
	}),
	appointmentColumnHelper.display({
		id: "actions",
		header: "การดำเนินการ",
		enableSorting: false,
		enableHiding: false,
		meta: {
			headerSrOnly: true,
			headClassName:
				"sticky right-0 z-10 w-0 p-0 pointer-coarse:w-auto pointer-coarse:px-3",
			cellClassName:
				"sticky right-0 z-10 w-0 p-0 text-right align-middle pointer-coarse:w-auto pointer-coarse:px-3",
		},
	}),
]);

export function useAppointmentsTable() {
	const { getVetDisplayName, getVetShortName, clearAllListFilters } =
		useAppointmentsWorkspaceContext();
	const { openCreateBooking, openDetailSheet } =
		useAppointmentsOverlaysContext();
	const {
		paginatedAppointments,
		totalItems,
		totalPages,
		isEmptyDataset,
		hasActiveFilter,
		columnVisibility,
		sorting,
		onSortingChange,
		pagination,
		onPaginationChange,
	} = useAppointmentsListContext();

	const table = useTable({
		features: dataTableFeatures,
		columns: appointmentTableColumns,
		data: [...paginatedAppointments],
		manualPagination: true,
		manualSorting: true,
		enableSortingRemoval: false,
		enableMultiSort: false,
		rowCount: totalItems,
		pageCount: totalPages,
		autoResetPageIndex: false,
		state: {
			pagination,
			columnVisibility,
			sorting,
		},
		onPaginationChange,
		onSortingChange,
		getRowId: (row) => String(row.appointmentId),
	});

	const getRowPresentation = useCallback(
		(appointment: AppointmentItemDto) => {
			const totalDurationMinutes = appointment.services.reduce(
				(sum, srv) => sum + srv.durationMinutes,
				0,
			);
			const primaryServiceName =
				appointment.services[0]?.serviceNameSnapshot ?? "บริการทั่วไป";
			const extraServicesCount = Math.max(0, appointment.services.length - 1);

			return {
				dateLabel: formatThaiShortDate(appointment.appointmentDate),
				timeRangeLabel: formatThaiTimeRangeFromIsos(
					appointment.scheduledStartAt,
					appointment.scheduledEndAt,
				),
				formattedPhone: formatPhoneNumber(appointment.ownerPhone),
				typeLabel: getAppointmentTypeLabel(appointment.appointmentType),
				typeMeta: APPOINTMENT_TYPE_VISUAL_MAP[appointment.appointmentType],
				primaryServiceSummary:
					extraServicesCount > 0
						? `${primaryServiceName} +${extraServicesCount} รายการ (${totalDurationMinutes} นาที)`
						: `${primaryServiceName} (${totalDurationMinutes} นาที)`,
				vetDisplayName: getVetDisplayName(appointment.veterinarianId),
				vetShortName: getVetShortName(appointment.veterinarianId),
				bookingMeta: getBookingStatusMeta(appointment.bookingStatus),
				confirmationMeta: getConfirmationStatusMeta(
					appointment.confirmationStatus,
				),
				bookingChannelLabel: getBookingChannelLabel(appointment.bookingChannel),
			};
		},
		[getVetDisplayName, getVetShortName],
	);

	const rowCards = useMemo(
		() =>
			paginatedAppointments.map((appointment) => ({
				appointment,
				view: getRowPresentation(appointment),
			})),
		[getRowPresentation, paginatedAppointments],
	);

	const currentPage = pagination.pageIndex + 1;
	const canGoPrevious = currentPage > 1;
	const canGoNext = currentPage < totalPages;

	const goToPage = useCallback(
		(pageNumber: number) => {
			const clamped = Math.max(1, Math.min(totalPages, pageNumber));
			onPaginationChange((prev) => ({ ...prev, pageIndex: clamped - 1 }));
		},
		[onPaginationChange, totalPages],
	);

	const goToPreviousPage = useCallback(() => {
		goToPage(currentPage - 1);
	}, [currentPage, goToPage]);

	const goToNextPage = useCallback(() => {
		goToPage(currentPage + 1);
	}, [currentPage, goToPage]);

	const openNewBooking = useCallback(() => {
		openCreateBooking();
	}, [openCreateBooking]);

	return {
		table,
		rowCards,
		totalItems,
		totalPages,
		currentPage,
		canGoPrevious,
		canGoNext,
		goToPage,
		goToPreviousPage,
		goToNextPage,
		isEmptyDataset,
		hasActiveFilter,
		clearAllListFilters,
		openNewBooking,
		openDetailSheet,
		getRowPresentation,
	};
}
