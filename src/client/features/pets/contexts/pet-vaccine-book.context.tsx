import { useNavigate } from "@tanstack/react-router";
import type { ReactNode, RefObject } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import type {
	AdministrationRoute,
	PetBookStatus,
	PetVaccineHistoryMock,
	PetVaccinePlanMock,
	PreventiveCategory,
	VaccinationSource,
	VaccineSafetyAlertMock,
	VerificationStatus,
} from "#/client/features/pets/hooks/use-pet-vaccine-book.mock";
import { usePetVaccineBookMock } from "#/client/features/pets/hooks/use-pet-vaccine-book.mock";
import {
	formatThaiLongDate,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

export type PreventiveCategoryFilter = "ALL" | PreventiveCategory;
export type HistorySourceFilter = "ALL" | VaccinationSource;

export interface CategoryFilterOption {
	value: PreventiveCategoryFilter;
	label: string;
	count: number;
}

export interface SourceFilterOption {
	value: HistorySourceFilter;
	label: string;
}

const HISTORY_PAGE_SIZE = 6;

const PLAN_STATUS_PRIORITY: Record<PetVaccinePlanMock["planStatus"], number> = {
	OVERDUE: 0,
	DUE: 1,
	PLANNED: 2,
	SKIPPED: 3,
	CANCELLED: 4,
};

export const HISTORY_SOURCE_OPTIONS: readonly SourceFilterOption[] = [
	{ value: "ALL", label: "ทุกแหล่งที่มา" },
	{ value: "IN_CLINIC", label: "ฉีด/ให้ในคลินิก" },
	{ value: "EXTERNAL_CLINIC", label: "ยืนยันจากสมุดคลินิกอื่น" },
	{ value: "OWNER_REPORTED", label: "เจ้าของแจ้ง (รอยืนยัน)" },
];

function parseIsoCalendarDate(isoDate: string): Date | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
	if (!match) return null;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	return new Date(year, month - 1, day);
}

function getDayDifference(targetIso: string, referenceIso: string): number {
	const target = parseIsoCalendarDate(targetIso);
	const reference = parseIsoCalendarDate(referenceIso);
	if (!target || !reference) return 0;
	const msPerDay = 1000 * 60 * 60 * 24;
	return Math.round((target.getTime() - reference.getTime()) / msPerDay);
}

const THAI_TIME_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
});

export function formatCategoryLabel(category: PreventiveCategory): string {
	switch (category) {
		case "VACCINE":
			return "วัคซีน";
		case "DEWORMING":
			return "ถ่ายพยาธิ";
		case "PARASITE_CONTROL":
			return "เห็บหมัด/หนอนหัวใจ";
	}
}

export function formatSourceLabel(source: VaccinationSource): string {
	switch (source) {
		case "IN_CLINIC":
			return "ในคลินิก";
		case "EXTERNAL_CLINIC":
			return "คลินิกอื่น";
		case "OWNER_REPORTED":
			return "เจ้าของแจ้ง";
	}
}

export function formatVerificationLabel(status: VerificationStatus): string {
	switch (status) {
		case "VERIFIED_IN_CLINIC":
			return "ยืนยันจากการรับบริการในคลินิก";
		case "DOCUMENT_VERIFIED":
			return "ยืนยันจากสมุด/ใบรับรอง";
		case "UNVERIFIED_OWNER_REPORT":
			return "คำบอกเล่าเจ้าของ (รอยืนยัน)";
	}
}

export function formatRouteLabel(route: AdministrationRoute | null): string {
	switch (route) {
		case "SUBCUTANEOUS":
			return "ฉีดใต้ผิวหนัง (SC)";
		case "INTRAMUSCULAR":
			return "ฉีดเข้ากล้ามเนื้อ (IM)";
		case "ORAL":
			return "รับประทาน (Oral)";
		case "TOPICAL":
			return "หยอดผิวหนัง (Topical)";
		case "INTRANASAL":
			return "หยอดจมูก (Intranasal)";
		default:
			return "—";
	}
}

export function formatPlanUrgencyLabel(
	plan: PetVaccinePlanMock,
	referenceDate: string,
): string {
	if (plan.planStatus === "SKIPPED") return "ข้ามรอบนี้";
	if (plan.planStatus === "CANCELLED") return "ยกเลิกแผน";

	const diffDays = getDayDifference(plan.plannedDueDate, referenceDate);

	if (plan.planStatus === "OVERDUE" || diffDays < 0) {
		const overdueDays = Math.abs(diffDays);
		return overdueDays > 0 ? `เลยกำหนด ${overdueDays} วัน` : "เลยกำหนดแล้ว";
	}

	if (diffDays === 0) return "ครบกำหนดวันนี้";
	if (plan.planStatus === "DUE") return `ครบกำหนดใน ${diffDays} วัน`;

	return "วางแผนไว้ล่วงหน้า";
}

export function formatAppointmentSlotLabel(isoDateTime: string): string {
	const parsed = new Date(isoDateTime);
	if (Number.isNaN(parsed.getTime())) return formatThaiShortDate(isoDateTime);
	const shortDate = formatThaiShortDate(parsed);
	const time = THAI_TIME_FORMATTER.format(parsed);
	return `${shortDate} ${time} น.`;
}

export function formatShortThaiDate(isoDate: string | null): string {
	return formatThaiShortDate(isoDate, "—");
}

export function formatLongThaiDate(isoDate: string | null): string {
	return formatThaiLongDate(isoDate, "—");
}

interface PetVaccineBookContextValue {
	petId: string;
	petStatus: PetBookStatus;
	isDeceased: boolean;
	referenceDate: string;
	isCompletelyEmpty: boolean;
	safetyAlerts: readonly VaccineSafetyAlertMock[];
	activeCategory: PreventiveCategoryFilter;
	categoryOptions: readonly CategoryFilterOption[];
	setActiveCategory: (next: PreventiveCategoryFilter) => void;
	activePlans: readonly PetVaccinePlanMock[];
	archivedPlans: readonly PetVaccinePlanMock[];
	visibleOverdueCount: number;
	visibleDueCount: number;
	searchQuery: string;
	searchInputRef: RefObject<HTMLInputElement | null>;
	setSearchQuery: (value: string) => void;
	clearSearchQuery: () => void;
	sourceFilter: HistorySourceFilter;
	setSourceFilter: (value: HistorySourceFilter) => void;
	hasActiveHistoryFilter: boolean;
	activeFilterCount: number;
	clearAllFilters: () => void;
	totalHistoryCount: number;
	filteredHistoryCount: number;
	paginatedHistory: readonly PetVaccineHistoryMock[];
	currentPage: number;
	totalPages: number;
	canGoPrevious: boolean;
	canGoNext: boolean;
	goToPage: (page: number) => void;
	goToPreviousPage: () => void;
	goToNextPage: () => void;
	selectedRecord: PetVaccineHistoryMock | null;
	isDetailSheetOpen: boolean;
	openRecordDetail: (recordId: number) => void;
	closeRecordDetail: () => void;
	onOpenMedicalRecord: () => void;
	onOpenEncounterRecord: (encounterCode: string) => void;
	onBookVaccineAppointment: (plan: PetVaccinePlanMock) => void;
	onViewLinkedAppointment: (appointmentCode: string) => void;
	onPreviewAttachment: (fileName: string) => void;
}

const PetVaccineBookContext = createContext<PetVaccineBookContextValue | null>(
	null,
);

export function PetVaccineBookProvider({ children }: { children: ReactNode }) {
	const navigate = useNavigate();
	const { petId, petStatus, referenceDate, safetyAlerts, plans, history } =
		usePetVaccineBookMock();

	const [prevPetId, setPrevPetId] = useState(petId);
	const [activeCategory, setActiveCategoryState] =
		useState<PreventiveCategoryFilter>("ALL");
	const [searchQuery, setSearchQueryState] = useState("");
	const [sourceFilter, setSourceFilterState] =
		useState<HistorySourceFilter>("ALL");
	const [currentPage, setCurrentPage] = useState(1);
	const [selectedRecordId, setSelectedRecordId] = useState<number | null>(null);
	const searchInputRef = useRef<HTMLInputElement>(null);

	if (prevPetId !== petId) {
		setPrevPetId(petId);
		setActiveCategoryState("ALL");
		setSearchQueryState("");
		setSourceFilterState("ALL");
		setCurrentPage(1);
		setSelectedRecordId(null);
	}

	const isDeceased = petStatus === "DECEASED";
	const isCompletelyEmpty = plans.length === 0 && history.length === 0;

	const categoryOptions = useMemo<readonly CategoryFilterOption[]>(() => {
		const countByCategory = (cat: PreventiveCategory) =>
			plans.filter((p) => p.category === cat).length +
			history.filter((h) => h.category === cat).length;

		return [
			{ value: "ALL", label: "ทั้งหมด", count: plans.length + history.length },
			{ value: "VACCINE", label: "วัคซีน", count: countByCategory("VACCINE") },
			{
				value: "DEWORMING",
				label: "ถ่ายพยาธิ",
				count: countByCategory("DEWORMING"),
			},
			{
				value: "PARASITE_CONTROL",
				label: "เห็บหมัด/หนอนหัวใจ",
				count: countByCategory("PARASITE_CONTROL"),
			},
		];
	}, [plans, history]);

	const { activePlans, archivedPlans, visibleOverdueCount, visibleDueCount } =
		useMemo(() => {
			const scopedPlans =
				activeCategory === "ALL"
					? plans
					: plans.filter((plan) => plan.category === activeCategory);

			const sortedActive = scopedPlans
				.filter(
					(plan) =>
						plan.planStatus === "OVERDUE" ||
						plan.planStatus === "DUE" ||
						plan.planStatus === "PLANNED",
				)
				.sort((a, b) => {
					const priorityDiff =
						PLAN_STATUS_PRIORITY[a.planStatus] -
						PLAN_STATUS_PRIORITY[b.planStatus];
					if (priorityDiff !== 0) return priorityDiff;
					return a.plannedDueDate.localeCompare(b.plannedDueDate);
				});

			const sortedArchived = scopedPlans
				.filter(
					(plan) =>
						plan.planStatus === "SKIPPED" || plan.planStatus === "CANCELLED",
				)
				.sort((a, b) => b.plannedDueDate.localeCompare(a.plannedDueDate));

			return {
				activePlans: sortedActive,
				archivedPlans: sortedArchived,
				visibleOverdueCount: sortedActive.filter(
					(plan) => plan.planStatus === "OVERDUE",
				).length,
				visibleDueCount: sortedActive.filter(
					(plan) => plan.planStatus === "DUE",
				).length,
			};
		}, [plans, activeCategory]);

	const filteredHistory = useMemo(() => {
		const normalizedQuery = searchQuery.trim().toLowerCase();

		return history
			.filter((record) => {
				if (activeCategory !== "ALL" && record.category !== activeCategory) {
					return false;
				}
				if (sourceFilter !== "ALL" && record.source !== sourceFilter) {
					return false;
				}
				if (!normalizedQuery) {
					return true;
				}

				const haystack = [
					record.itemName,
					record.targetDiseases,
					record.lotNumber,
					record.manufacturer,
					record.responsibleVetName,
					record.externalClinicName,
					record.encounterCode,
				]
					.filter(Boolean)
					.join(" ")
					.toLowerCase();

				return haystack.includes(normalizedQuery);
			})
			.sort((a, b) => b.administeredDate.localeCompare(a.administeredDate));
	}, [history, activeCategory, sourceFilter, searchQuery]);

	const totalPages = Math.max(
		1,
		Math.ceil(filteredHistory.length / HISTORY_PAGE_SIZE),
	);
	const safeCurrentPage = Math.min(currentPage, totalPages);

	const paginatedHistory = useMemo(() => {
		const start = (safeCurrentPage - 1) * HISTORY_PAGE_SIZE;
		return filteredHistory.slice(start, start + HISTORY_PAGE_SIZE);
	}, [filteredHistory, safeCurrentPage]);

	const selectedRecord = useMemo(
		() =>
			selectedRecordId !== null
				? (history.find((item) => item.recordId === selectedRecordId) ?? null)
				: null,
		[history, selectedRecordId],
	);

	const setActiveCategory = useCallback((next: PreventiveCategoryFilter) => {
		setActiveCategoryState(next);
		setCurrentPage(1);
	}, []);

	const setSearchQuery = useCallback((value: string) => {
		setSearchQueryState(value);
		setCurrentPage(1);
	}, []);

	const clearSearchQuery = useCallback(() => {
		setSearchQueryState("");
		setCurrentPage(1);
		searchInputRef.current?.focus();
	}, []);

	const setSourceFilter = useCallback((value: HistorySourceFilter) => {
		setSourceFilterState(value);
		setCurrentPage(1);
	}, []);

	const clearAllFilters = useCallback(() => {
		setActiveCategoryState("ALL");
		setSearchQueryState("");
		setSourceFilterState("ALL");
		setCurrentPage(1);
	}, []);

	const activeFilterCount =
		(activeCategory !== "ALL" ? 1 : 0) +
		(sourceFilter !== "ALL" ? 1 : 0) +
		(searchQuery.trim().length > 0 ? 1 : 0);

	const goToPage = useCallback(
		(page: number) => {
			setCurrentPage(Math.max(1, Math.min(totalPages, page)));
		},
		[totalPages],
	);

	const goToPreviousPage = useCallback(() => {
		setCurrentPage((prev) => Math.max(1, prev - 1));
	}, []);

	const goToNextPage = useCallback(() => {
		setCurrentPage((prev) => Math.min(totalPages, prev + 1));
	}, [totalPages]);

	const openRecordDetail = useCallback((recordId: number) => {
		setSelectedRecordId(recordId);
	}, []);

	const closeRecordDetail = useCallback(() => {
		setSelectedRecordId(null);
	}, []);

	const onOpenMedicalRecord = useCallback(() => {
		toast.add({
			title: "รอเชื่อมต่อโมดูลเวชระเบียน",
			description:
				"การบันทึกฉีดวัคซีน วางแผน และบันทึกประวัติจากคลินิกอื่นจะพาไปที่หน้าเวชระเบียน (Domain 03) เมื่อพร้อมใช้งาน",
			type: "info",
		});
	}, []);

	const onOpenEncounterRecord = useCallback((encounterCode: string) => {
		toast.add({
			title: `รอเปิดเวชระเบียน ${encounterCode}`,
			description:
				"ลิงก์เชื่อมต่อไปยังรายการตรวจรักษา (Clinical Encounter) กำลังอยู่ในระหว่างพัฒนา",
			type: "info",
		});
	}, []);

	const onBookVaccineAppointment = useCallback(
		(plan: PetVaccinePlanMock) => {
			const numericPetId = Number(petId);
			void navigate({
				to: "/appointments",
				search: {
					openCreate: true,
					petId:
						Number.isFinite(numericPetId) && numericPetId > 0
							? numericPetId
							: undefined,
					vaccinePlanId: plan.planId,
					date: plan.plannedDueDate,
				},
			});
		},
		[navigate, petId],
	);

	const onViewLinkedAppointment = useCallback(
		(appointmentCode: string) => {
			const matchedPlan = plans.find(
				(item) => item.linkedAppointment?.appointmentCode === appointmentCode,
			);
			const linked = matchedPlan?.linkedAppointment;
			if (linked) {
				void navigate({
					to: "/appointments",
					search: {
						appointmentId: linked.appointmentId,
						date: linked.scheduledAt.slice(0, 10),
						view: "calendar",
					},
				});
				return;
			}
			void navigate({
				to: "/appointments",
				search: {
					view: "today",
				},
			});
		},
		[navigate, plans],
	);

	const onPreviewAttachment = useCallback((fileName: string) => {
		toast.add({
			title: "รอเชื่อมต่อระบบดูไฟล์แนบ",
			description: `ไฟล์ "${fileName}" จะสามารถเปิดดูภาพขยายได้เมื่อเชื่อมต่อระบบจัดเก็บเอกสารแล้ว`,
			type: "info",
		});
	}, []);

	const value = useMemo<PetVaccineBookContextValue>(
		() => ({
			petId,
			petStatus,
			isDeceased,
			referenceDate,
			isCompletelyEmpty,
			safetyAlerts,
			activeCategory,
			categoryOptions,
			setActiveCategory,
			activePlans,
			archivedPlans,
			visibleOverdueCount,
			visibleDueCount,
			searchQuery,
			searchInputRef,
			setSearchQuery,
			clearSearchQuery,
			sourceFilter,
			setSourceFilter,
			hasActiveHistoryFilter: activeFilterCount > 0,
			activeFilterCount,
			clearAllFilters,
			totalHistoryCount: history.length,
			filteredHistoryCount: filteredHistory.length,
			paginatedHistory,
			currentPage: safeCurrentPage,
			totalPages,
			canGoPrevious: safeCurrentPage > 1,
			canGoNext: safeCurrentPage < totalPages,
			goToPage,
			goToPreviousPage,
			goToNextPage,
			selectedRecord,
			isDetailSheetOpen: selectedRecord !== null,
			openRecordDetail,
			closeRecordDetail,
			onOpenMedicalRecord,
			onOpenEncounterRecord,
			onBookVaccineAppointment,
			onViewLinkedAppointment,
			onPreviewAttachment,
		}),
		[
			petId,
			petStatus,
			isDeceased,
			referenceDate,
			isCompletelyEmpty,
			safetyAlerts,
			activeCategory,
			categoryOptions,
			setActiveCategory,
			activePlans,
			archivedPlans,
			visibleOverdueCount,
			visibleDueCount,
			searchQuery,
			setSearchQuery,
			clearSearchQuery,
			sourceFilter,
			setSourceFilter,
			activeFilterCount,
			clearAllFilters,
			history.length,
			filteredHistory.length,
			paginatedHistory,
			safeCurrentPage,
			totalPages,
			goToPage,
			goToPreviousPage,
			goToNextPage,
			selectedRecord,
			openRecordDetail,
			closeRecordDetail,
			onOpenMedicalRecord,
			onOpenEncounterRecord,
			onBookVaccineAppointment,
			onViewLinkedAppointment,
			onPreviewAttachment,
		],
	);

	return (
		<PetVaccineBookContext.Provider value={value}>
			{children}
		</PetVaccineBookContext.Provider>
	);
}

export function usePetVaccineBookContext(): PetVaccineBookContextValue {
	const context = useContext(PetVaccineBookContext);
	if (!context) {
		throw new Error(
			"usePetVaccineBookContext must be used inside <PetVaccineBookProvider>",
		);
	}
	return context;
}
