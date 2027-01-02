import { useQuery } from "@tanstack/react-query";
import type { ReactNode, RefObject } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServiceCategoriesQuery } from "#/client/caches/core/queries/list-service-categories.query";
import {
	buildArchivedRecallItems,
	buildBookingPrefillFromRecallItem,
	buildCloseTargetFromRecallItem,
	buildContactTargetFromRecallItem,
	computeRecallCounts,
	filterFollowUpRecallItems,
	filterVaccineRecallItems,
	groupRecallItemsByUrgency,
	isFollowUpArchived,
	isVaccinePlanArchived,
	mapFollowUpToRecallItem,
	mapVaccinePlanToRecallItem,
} from "#/client/features/appointments/helpers/appointment/appointment-recall.helper";
import {
	useAppointmentActions,
	useAppointmentsBoardData,
} from "#/client/features/appointments/hooks/appointment/use-appointments";
import type {
	AppointmentRecallCloseFormValues,
	AppointmentRecallCloseTarget,
	AppointmentRecallContactFormValues,
	AppointmentRecallContactTarget,
	AppointmentRecallCounts,
	AppointmentRecallFollowUpTypeFilter,
	AppointmentRecallItemView,
	AppointmentRecallTab,
	AppointmentRecallUrgencyGroup,
	AppointmentRecallVaccineCategoryFilter,
} from "#/client/features/appointments/models/appointment/appointment-recall.model";
import type { AppCollapsibleArchivedItem } from "#/client/shared/components/app-collapsible-archived-footer";
import { flattenServiceCategoryTree } from "#/client/shared/helpers/service-category-tree.helper";
import { useAppointmentOverlayContext } from "./appointment-overlay.context";

interface AppointmentRecallContextValue {
	readonly isOpen: boolean;
	readonly openSheet: (initialTab?: AppointmentRecallTab) => void;
	readonly closeSheet: () => void;
	readonly handleSheetOpenChange: (open: boolean) => void;
	readonly activeTab: AppointmentRecallTab;
	readonly setActiveTab: (tab: AppointmentRecallTab) => void;
	readonly searchInputRef: RefObject<HTMLInputElement | null>;
	readonly searchQuery: string;
	readonly setSearchQuery: (value: string) => void;
	readonly clearSearch: () => void;
	readonly followUpTypeFilter: AppointmentRecallFollowUpTypeFilter;
	readonly setFollowUpTypeFilter: (
		value: AppointmentRecallFollowUpTypeFilter,
	) => void;
	readonly vaccineCategoryFilter: AppointmentRecallVaccineCategoryFilter;
	readonly setVaccineCategoryFilter: (
		value: AppointmentRecallVaccineCategoryFilter,
	) => void;
	readonly pdpaPhoneOnly: boolean;
	readonly togglePdpaPhoneOnly: () => void;
	readonly hasActiveFilters: boolean;
	readonly resetFilters: () => void;
	readonly counts: AppointmentRecallCounts;
	readonly urgencyGroups: readonly AppointmentRecallUrgencyGroup[];
	readonly archivedItems: readonly AppCollapsibleArchivedItem[];
	readonly totalActionableInActiveTab: number;
	readonly filteredActionableInActiveTab: number;
	readonly contactTarget: AppointmentRecallContactTarget | null;
	readonly openContactDialog: (item: AppointmentRecallItemView) => void;
	readonly closeContactDialog: () => void;
	readonly submitContact: (
		values: AppointmentRecallContactFormValues,
	) => Promise<void>;
	readonly isSubmittingContact: boolean;
	readonly closeTarget: AppointmentRecallCloseTarget | null;
	readonly openCloseDialog: (item: AppointmentRecallItemView) => void;
	readonly closeCloseDialog: () => void;
	readonly submitClose: (
		values: AppointmentRecallCloseFormValues,
	) => Promise<void>;
	readonly isSubmittingClose: boolean;
	readonly bookFromRecallItem: (item: AppointmentRecallItemView) => void;
	readonly openLinkedAppointment: (appointmentId: number) => void;
}

const AppointmentRecallContext =
	createContext<AppointmentRecallContextValue | null>(null);

export function AppointmentRecallProvider({
	children,
}: {
	readonly children: ReactNode;
}) {
	const { todayIso, followUps, vaccinePlans, getVetShortName } =
		useAppointmentsBoardData();
	const {
		recordFollowUpContact,
		isRecordingFollowUpContact,
		cancelFollowUp,
		isCancellingFollowUp,
		recordVaccinePlanContact,
		isRecordingVaccinePlanContact,
		skipVaccinePlan,
		isSkippingVaccinePlan,
	} = useAppointmentActions();
	const {
		recallSheetOpen,
		recallActiveTab,
		setRecallActiveTab,
		openRecallSheet,
		closeRecallSheet,
		openCreateBookingFromRecall,
		openAppointmentDetailFromRecall,
	} = useAppointmentOverlayContext();

	const serviceCatalogsQuery = useQuery(listServiceCatalogsQuery());
	const serviceCategoriesQuery = useQuery(listServiceCategoriesQuery());
	const serviceCategories = useMemo(
		() => flattenServiceCategoryTree(serviceCategoriesQuery.data ?? []),
		[serviceCategoriesQuery.data],
	);

	const searchInputRef = useRef<HTMLInputElement | null>(null);
	const [searchQuery, setSearchQuery] = useState("");
	const [followUpTypeFilter, setFollowUpTypeFilter] =
		useState<AppointmentRecallFollowUpTypeFilter>("ALL");
	const [vaccineCategoryFilter, setVaccineCategoryFilter] =
		useState<AppointmentRecallVaccineCategoryFilter>("ALL");
	const [pdpaPhoneOnly, setPdpaPhoneOnly] = useState(false);

	const [contactTarget, setContactTarget] =
		useState<AppointmentRecallContactTarget | null>(null);
	const [closeTarget, setCloseTarget] =
		useState<AppointmentRecallCloseTarget | null>(null);

	useEffect(() => {
		if (!recallSheetOpen) {
			setContactTarget(null);
			setCloseTarget(null);
		}
	}, [recallSheetOpen]);

	const {
		activeFollowUpItems,
		archivedFollowUpItems,
		activeVaccinePlanItems,
		archivedVaccinePlanItems,
	} = useMemo(() => {
		const nextActiveFollowUps: AppointmentRecallItemView[] = [];
		const nextArchivedFollowUps: AppointmentRecallItemView[] = [];
		for (const raw of followUps) {
			const view = mapFollowUpToRecallItem(raw, todayIso, getVetShortName);
			if (isFollowUpArchived(raw)) {
				nextArchivedFollowUps.push(view);
			} else {
				nextActiveFollowUps.push(view);
			}
		}

		const nextActiveVaccinePlans: AppointmentRecallItemView[] = [];
		const nextArchivedVaccinePlans: AppointmentRecallItemView[] = [];
		for (const raw of vaccinePlans) {
			const view = mapVaccinePlanToRecallItem(raw, todayIso);
			if (isVaccinePlanArchived(raw)) {
				nextArchivedVaccinePlans.push(view);
			} else {
				nextActiveVaccinePlans.push(view);
			}
		}

		return {
			activeFollowUpItems: nextActiveFollowUps,
			archivedFollowUpItems: nextArchivedFollowUps,
			activeVaccinePlanItems: nextActiveVaccinePlans,
			archivedVaccinePlanItems: nextArchivedVaccinePlans,
		};
	}, [followUps, vaccinePlans, todayIso, getVetShortName]);

	const activeTabItems =
		recallActiveTab === "FOLLOW_UPS"
			? activeFollowUpItems
			: activeVaccinePlanItems;

	const counts = useMemo(
		() =>
			computeRecallCounts({
				activeFollowUps: activeFollowUpItems,
				activeVaccinePlans: activeVaccinePlanItems,
				activeTabItems,
			}),
		[activeFollowUpItems, activeVaccinePlanItems, activeTabItems],
	);

	const filteredActiveItems = useMemo(() => {
		if (recallActiveTab === "FOLLOW_UPS") {
			return filterFollowUpRecallItems(activeFollowUpItems, {
				searchQuery,
				typeFilter: followUpTypeFilter,
				pdpaPhoneOnly,
			});
		}
		return filterVaccineRecallItems(activeVaccinePlanItems, {
			searchQuery,
			categoryFilter: vaccineCategoryFilter,
			pdpaPhoneOnly,
		});
	}, [
		recallActiveTab,
		activeFollowUpItems,
		activeVaccinePlanItems,
		searchQuery,
		followUpTypeFilter,
		vaccineCategoryFilter,
		pdpaPhoneOnly,
	]);

	const filteredArchivedRawItems = useMemo(() => {
		if (recallActiveTab === "FOLLOW_UPS") {
			return filterFollowUpRecallItems(archivedFollowUpItems, {
				searchQuery,
				typeFilter: followUpTypeFilter,
				pdpaPhoneOnly,
			});
		}
		return filterVaccineRecallItems(archivedVaccinePlanItems, {
			searchQuery,
			categoryFilter: vaccineCategoryFilter,
			pdpaPhoneOnly,
		});
	}, [
		recallActiveTab,
		archivedFollowUpItems,
		archivedVaccinePlanItems,
		searchQuery,
		followUpTypeFilter,
		vaccineCategoryFilter,
		pdpaPhoneOnly,
	]);

	const urgencyGroups = useMemo(
		() => groupRecallItemsByUrgency(filteredActiveItems),
		[filteredActiveItems],
	);

	const openLinkedAppointment = useCallback(
		(appointmentId: number) => {
			openAppointmentDetailFromRecall(appointmentId);
		},
		[openAppointmentDetailFromRecall],
	);

	const archivedItems = useMemo(
		() =>
			buildArchivedRecallItems(filteredArchivedRawItems, openLinkedAppointment),
		[filteredArchivedRawItems, openLinkedAppointment],
	);

	const hasActiveFilters = useMemo(() => {
		if (searchQuery.trim().length > 0 || pdpaPhoneOnly) return true;
		if (recallActiveTab === "FOLLOW_UPS") {
			return followUpTypeFilter !== "ALL";
		}
		return vaccineCategoryFilter !== "ALL";
	}, [
		searchQuery,
		pdpaPhoneOnly,
		recallActiveTab,
		followUpTypeFilter,
		vaccineCategoryFilter,
	]);

	const clearSearch = useCallback(() => {
		setSearchQuery("");
	}, []);

	const resetFilters = useCallback(() => {
		setSearchQuery("");
		setFollowUpTypeFilter("ALL");
		setVaccineCategoryFilter("ALL");
		setPdpaPhoneOnly(false);
	}, []);

	const togglePdpaPhoneOnly = useCallback(() => {
		setPdpaPhoneOnly((prev) => !prev);
	}, []);

	const handleSheetOpenChange = useCallback(
		(open: boolean) => {
			if (open) {
				openRecallSheet();
				return;
			}
			if (contactTarget !== null || closeTarget !== null) {
				setContactTarget(null);
				setCloseTarget(null);
				return;
			}
			closeRecallSheet();
		},
		[openRecallSheet, closeRecallSheet, contactTarget, closeTarget],
	);

	const openContactDialog = useCallback((item: AppointmentRecallItemView) => {
		setContactTarget(buildContactTargetFromRecallItem(item));
	}, []);

	const closeContactDialog = useCallback(() => {
		setContactTarget(null);
	}, []);

	const openCloseDialog = useCallback((item: AppointmentRecallItemView) => {
		setCloseTarget(buildCloseTargetFromRecallItem(item));
	}, []);

	const closeCloseDialog = useCallback(() => {
		setCloseTarget(null);
	}, []);

	const submitContact = useCallback(
		async (values: AppointmentRecallContactFormValues) => {
			if (!contactTarget) return;
			const trimmedNote = values.note.trim();
			if (!trimmedNote) return;

			if (contactTarget.kind === "FOLLOW_UP") {
				await recordFollowUpContact({
					followUpId: contactTarget.followUpId,
					note: trimmedNote,
					markAsCompleted: values.markAsCompleted,
				});
			} else {
				await recordVaccinePlanContact({
					vaccinationPlanId: contactTarget.vaccinationPlanId,
					note: trimmedNote,
				});
			}
			setContactTarget(null);
		},
		[contactTarget, recordFollowUpContact, recordVaccinePlanContact],
	);

	const submitClose = useCallback(
		async (values: AppointmentRecallCloseFormValues) => {
			if (!closeTarget) return;
			const trimmedReason = values.reason.trim();
			if (!trimmedReason) return;

			if (closeTarget.kind === "CANCEL_FOLLOW_UP") {
				await cancelFollowUp({
					followUpId: closeTarget.followUpId,
					reason: trimmedReason,
				});
			} else {
				await skipVaccinePlan({
					vaccinationPlanId: closeTarget.vaccinationPlanId,
					reason: trimmedReason,
				});
			}
			setCloseTarget(null);
		},
		[closeTarget, cancelFollowUp, skipVaccinePlan],
	);

	const bookFromRecallItem = useCallback(
		(item: AppointmentRecallItemView) => {
			const prefill = buildBookingPrefillFromRecallItem({
				item,
				todayIso,
				services: serviceCatalogsQuery.data ?? [],
				categories: serviceCategories,
			});
			openCreateBookingFromRecall(prefill);
		},
		[
			todayIso,
			serviceCatalogsQuery.data,
			serviceCategories,
			openCreateBookingFromRecall,
		],
	);

	const value = useMemo<AppointmentRecallContextValue>(
		() => ({
			isOpen: recallSheetOpen,
			openSheet: openRecallSheet,
			closeSheet: closeRecallSheet,
			handleSheetOpenChange,
			activeTab: recallActiveTab,
			setActiveTab: setRecallActiveTab,
			searchInputRef,
			searchQuery,
			setSearchQuery,
			clearSearch,
			followUpTypeFilter,
			setFollowUpTypeFilter,
			vaccineCategoryFilter,
			setVaccineCategoryFilter,
			pdpaPhoneOnly,
			togglePdpaPhoneOnly,
			hasActiveFilters,
			resetFilters,
			counts,
			urgencyGroups,
			archivedItems,
			totalActionableInActiveTab: activeTabItems.length,
			filteredActionableInActiveTab: filteredActiveItems.length,
			contactTarget,
			openContactDialog,
			closeContactDialog,
			submitContact,
			isSubmittingContact:
				isRecordingFollowUpContact || isRecordingVaccinePlanContact,
			closeTarget,
			openCloseDialog,
			closeCloseDialog,
			submitClose,
			isSubmittingClose: isCancellingFollowUp || isSkippingVaccinePlan,
			bookFromRecallItem,
			openLinkedAppointment,
		}),
		[
			recallSheetOpen,
			openRecallSheet,
			closeRecallSheet,
			handleSheetOpenChange,
			recallActiveTab,
			setRecallActiveTab,
			searchQuery,
			clearSearch,
			followUpTypeFilter,
			vaccineCategoryFilter,
			pdpaPhoneOnly,
			togglePdpaPhoneOnly,
			hasActiveFilters,
			resetFilters,
			counts,
			urgencyGroups,
			archivedItems,
			activeTabItems.length,
			filteredActiveItems.length,
			contactTarget,
			openContactDialog,
			closeContactDialog,
			submitContact,
			isRecordingFollowUpContact,
			isRecordingVaccinePlanContact,
			closeTarget,
			openCloseDialog,
			closeCloseDialog,
			submitClose,
			isCancellingFollowUp,
			isSkippingVaccinePlan,
			bookFromRecallItem,
			openLinkedAppointment,
		],
	);

	return (
		<AppointmentRecallContext.Provider value={value}>
			{children}
		</AppointmentRecallContext.Provider>
	);
}

export function useAppointmentRecallContext(): AppointmentRecallContextValue {
	const context = useContext(AppointmentRecallContext);
	if (!context) {
		throw new Error(
			"useAppointmentRecallContext must be used inside AppointmentRecallProvider",
		);
	}
	return context;
}
