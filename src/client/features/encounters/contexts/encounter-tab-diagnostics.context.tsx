import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { getDiagnosticCatalogsQuery } from "#/client/caches/encounters/queries/get-diagnostic-catalogs.query";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import type {
	DiagnosticTabSummaryMetrics,
	EncounterTabDiagnosticsCapabilities,
} from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import {
	computeDiagnosticTabSummaryMetrics,
	filterDiagnosticOrders,
	resolveEncounterTabDiagnosticsCapabilities,
} from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import type { DiagnosticOrdersFilter } from "#/client/features/encounters/models/encounters-diagnostics-forms.model";
import type { DiagnosticAttachmentMimeTypeDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	DiagnosticCatalogItemDto,
	DiagnosticOrderItemDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";

export interface DiagnosticAttachmentPreviewTarget {
	readonly fileName: string;
	readonly mimeType: DiagnosticAttachmentMimeTypeDto;
	readonly fileSizeBytes: number;
	readonly fileUrl: string;
	readonly uploadedByName?: string | null;
	readonly uploadedAt?: string | null;
}

export interface EncounterTabDiagnosticsContextValue {
	readonly capabilities: EncounterTabDiagnosticsCapabilities;
	readonly catalogs: readonly DiagnosticCatalogItemDto[];
	readonly catalogById: ReadonlyMap<number, DiagnosticCatalogItemDto>;
	readonly diagnosticOrders: readonly DiagnosticOrderItemDto[];
	readonly filteredOrders: readonly DiagnosticOrderItemDto[];
	readonly orderFilter: DiagnosticOrdersFilter;
	readonly setOrderFilter: (next: DiagnosticOrdersFilter) => void;
	readonly summaryMetrics: DiagnosticTabSummaryMetrics;
	readonly orderSheetOpen: boolean;
	readonly openOrderSheet: () => void;
	readonly setOrderSheetOpen: (open: boolean) => void;
	readonly resultTargetOrder: DiagnosticOrderItemDto | null;
	readonly openResultSheet: (order: DiagnosticOrderItemDto) => void;
	readonly closeResultSheet: () => void;
	readonly reviewTargetOrder: DiagnosticOrderItemDto | null;
	readonly openReviewDialog: (order: DiagnosticOrderItemDto) => void;
	readonly closeReviewDialog: () => void;
	readonly cancelTargetOrder: DiagnosticOrderItemDto | null;
	readonly openCancelDialog: (order: DiagnosticOrderItemDto) => void;
	readonly closeCancelDialog: () => void;
	readonly previewAttachment: DiagnosticAttachmentPreviewTarget | null;
	readonly openPreviewAttachment: (
		target: DiagnosticAttachmentPreviewTarget,
	) => void;
	readonly closePreviewAttachment: () => void;
}

const EncounterTabDiagnosticsContext =
	createContext<EncounterTabDiagnosticsContextValue | null>(null);

export interface EncounterTabDiagnosticsProviderProps {
	readonly children: ReactNode;
}

export function EncounterTabDiagnosticsProvider({
	children,
}: EncounterTabDiagnosticsProviderProps) {
	const { merged, permissions } = useEncounterDetailContext();
	const { encounter, diagnosticOrders } = merged.detail;
	const allergyRecords = merged.allergyRecords;

	const catalogsQuery = useQuery(getDiagnosticCatalogsQuery());

	const capabilities = useMemo(
		() =>
			resolveEncounterTabDiagnosticsCapabilities({
				encounter,
				petStatus: allergyRecords?.petStatus ?? null,
				permissions,
			}),
		[allergyRecords?.petStatus, encounter, permissions],
	);

	const catalogs = useMemo(
		() => catalogsQuery.data?.catalogs ?? [],
		[catalogsQuery.data],
	);

	const catalogById = useMemo(
		() =>
			new Map<number, DiagnosticCatalogItemDto>(
				catalogs.map((item) => [item.diagnosticCatalogId, item]),
			),
		[catalogs],
	);

	const [orderFilter, setOrderFilter] = useState<DiagnosticOrdersFilter>("ALL");

	const filteredOrders = useMemo(
		() => filterDiagnosticOrders(diagnosticOrders, orderFilter),
		[diagnosticOrders, orderFilter],
	);

	const summaryMetrics = useMemo(
		() => computeDiagnosticTabSummaryMetrics(diagnosticOrders),
		[diagnosticOrders],
	);

	const [orderSheetOpen, setOrderSheetOpenState] = useState(false);
	const [resultTargetOrderId, setResultTargetOrderId] = useState<number | null>(
		null,
	);
	const [reviewTargetOrderId, setReviewTargetOrderId] = useState<number | null>(
		null,
	);
	const [cancelTargetOrderId, setCancelTargetOrderId] = useState<number | null>(
		null,
	);
	const [previewAttachment, setPreviewAttachment] =
		useState<DiagnosticAttachmentPreviewTarget | null>(null);

	const resultTargetOrder = useMemo(
		() =>
			resultTargetOrderId !== null
				? (diagnosticOrders.find(
						(item) => item.diagnosticOrderId === resultTargetOrderId,
					) ?? null)
				: null,
		[diagnosticOrders, resultTargetOrderId],
	);

	const reviewTargetOrder = useMemo(
		() =>
			reviewTargetOrderId !== null
				? (diagnosticOrders.find(
						(item) => item.diagnosticOrderId === reviewTargetOrderId,
					) ?? null)
				: null,
		[diagnosticOrders, reviewTargetOrderId],
	);

	const cancelTargetOrder = useMemo(
		() =>
			cancelTargetOrderId !== null
				? (diagnosticOrders.find(
						(item) => item.diagnosticOrderId === cancelTargetOrderId,
					) ?? null)
				: null,
		[diagnosticOrders, cancelTargetOrderId],
	);

	const closePrimaryOverlays = useCallback(() => {
		setOrderSheetOpenState(false);
		setResultTargetOrderId(null);
		setReviewTargetOrderId(null);
		setCancelTargetOrderId(null);
	}, []);

	const openOrderSheet = useCallback(() => {
		closePrimaryOverlays();
		setPreviewAttachment(null);
		setOrderSheetOpenState(true);
	}, [closePrimaryOverlays]);

	const setOrderSheetOpen = useCallback((open: boolean) => {
		setOrderSheetOpenState(open);
	}, []);

	const openResultSheet = useCallback(
		(order: DiagnosticOrderItemDto) => {
			closePrimaryOverlays();
			setPreviewAttachment(null);
			setResultTargetOrderId(order.diagnosticOrderId);
		},
		[closePrimaryOverlays],
	);

	const closeResultSheet = useCallback(() => {
		setResultTargetOrderId(null);
	}, []);

	const openReviewDialog = useCallback(
		(order: DiagnosticOrderItemDto) => {
			closePrimaryOverlays();
			setPreviewAttachment(null);
			setReviewTargetOrderId(order.diagnosticOrderId);
		},
		[closePrimaryOverlays],
	);

	const closeReviewDialog = useCallback(() => {
		setReviewTargetOrderId(null);
	}, []);

	const openCancelDialog = useCallback(
		(order: DiagnosticOrderItemDto) => {
			closePrimaryOverlays();
			setPreviewAttachment(null);
			setCancelTargetOrderId(order.diagnosticOrderId);
		},
		[closePrimaryOverlays],
	);

	const closeCancelDialog = useCallback(() => {
		setCancelTargetOrderId(null);
	}, []);

	const openPreviewAttachment = useCallback(
		(target: DiagnosticAttachmentPreviewTarget) => {
			setPreviewAttachment(target);
		},
		[],
	);

	const closePreviewAttachment = useCallback(() => {
		setPreviewAttachment(null);
	}, []);

	const value = useMemo<EncounterTabDiagnosticsContextValue>(
		() => ({
			capabilities,
			catalogs,
			catalogById,
			diagnosticOrders,
			filteredOrders,
			orderFilter,
			setOrderFilter,
			summaryMetrics,
			orderSheetOpen,
			openOrderSheet,
			setOrderSheetOpen,
			resultTargetOrder,
			openResultSheet,
			closeResultSheet,
			reviewTargetOrder,
			openReviewDialog,
			closeReviewDialog,
			cancelTargetOrder,
			openCancelDialog,
			closeCancelDialog,
			previewAttachment,
			openPreviewAttachment,
			closePreviewAttachment,
		}),
		[
			cancelTargetOrder,
			capabilities,
			catalogById,
			catalogs,
			closeCancelDialog,
			closePreviewAttachment,
			closeResultSheet,
			closeReviewDialog,
			diagnosticOrders,
			filteredOrders,
			openCancelDialog,
			openOrderSheet,
			openPreviewAttachment,
			openResultSheet,
			openReviewDialog,
			orderFilter,
			orderSheetOpen,
			previewAttachment,
			resultTargetOrder,
			reviewTargetOrder,
			setOrderSheetOpen,
			summaryMetrics,
		],
	);

	return (
		<EncounterTabDiagnosticsContext.Provider value={value}>
			{children}
		</EncounterTabDiagnosticsContext.Provider>
	);
}

export function useEncounterTabDiagnosticsContext(): EncounterTabDiagnosticsContextValue {
	const context = useContext(EncounterTabDiagnosticsContext);
	if (!context) {
		throw new Error(
			"useEncounterTabDiagnosticsContext must be used inside <EncounterTabDiagnosticsProvider>",
		);
	}
	return context;
}
