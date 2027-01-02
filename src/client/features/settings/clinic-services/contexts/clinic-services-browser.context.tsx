import { useSuspenseQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServiceCategoriesQuery } from "#/client/caches/core/queries/list-service-categories.query";
import { listServicePricesQuery } from "#/client/caches/core/queries/list-service-prices.query";
import { flattenServiceCategoryTree } from "#/client/shared/helpers/service-category-tree.helper";
import { useDebouncedValue } from "#/client/shared/hooks/use-debounced-value";
import type {
	ServiceCatalogItemDto,
	ServiceCategoryDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";
import { buildClinicServiceBrowserData } from "../helpers/clinic-services.helper";
import { useExpandedServiceCategories } from "../hooks/use-expanded-service-categories";
import type {
	ClinicServiceDetailTab,
	ClinicServiceStatusFilter,
	ClinicServicesCategoryDialogState,
	ClinicServicesSheetView,
} from "../models/clinic-services.model";

type PendingGuardAction =
	| { readonly kind: "close" }
	| { readonly kind: "back" }
	| { readonly kind: "cancel-edit" };

interface ClinicServicesBrowserContextValue {
	categories: readonly ServiceCategoryDto[];
	catalogs: readonly ServiceCatalogItemDto[];
	prices: readonly ServicePriceDto[];
	searchQuery: string;
	setSearchQuery: (value: string) => void;
	statusFilter: ClinicServiceStatusFilter;
	setStatusFilter: (value: ClinicServiceStatusFilter) => void;
	browserData: ReturnType<typeof buildClinicServiceBrowserData>;
	hasExpandableCategories: boolean;
	areAllVisibleExpanded: boolean;
	isCategoryExpanded: (categoryId: number) => boolean;
	setCategoryExpanded: (categoryId: number, nextOpen: boolean) => void;
	expandCategory: (categoryId: number) => void;
	toggleExpandAllVisible: () => void;
	sheetOpen: boolean;
	viewStack: readonly ClinicServicesSheetView[];
	currentView: ClinicServicesSheetView | null;
	canGoBack: boolean;
	activeServiceTab: ClinicServiceDetailTab;
	setActiveServiceTab: (tab: ClinicServiceDetailTab) => void;
	isDetailFormDirty: boolean;
	setIsDetailFormDirty: (dirty: boolean) => void;
	isDetailFormPending: boolean;
	setIsDetailFormPending: (pending: boolean) => void;
	isDetailFormEditing: boolean;
	setIsDetailFormEditing: (editing: boolean) => void;
	isPricingRevisionOpen: boolean;
	setIsPricingRevisionOpen: (open: boolean) => void;
	serviceEditResetNonce: number;
	triggerServiceEditReset: () => void;
	requestCancelDetailEdit: () => void;
	activatePromptServiceId: number | null;
	openActivatePrompt: (serviceCatalogId: number) => void;
	closeActivatePrompt: () => void;
	editingPriceId: number | null;
	openEditPriceDialog: (servicePriceId: number) => void;
	closeEditPriceDialog: () => void;
	deleteTargetCategoryId: number | null;
	openDeleteCategoryDialog: (categoryId: number) => void;
	closeDeleteCategoryDialog: () => void;
	completeCategoryDelete: (deletedCategoryId: number) => void;
	categoryDialog: ClinicServicesCategoryDialogState | null;
	openCreateCategoryDialog: (
		source: "detail-sheet" | "create-wizard",
		defaultParentCategoryId?: number | null,
	) => void;
	openEditCategoryDialog: (categoryId: number) => void;
	closeCategoryDialog: () => void;
	isDiscardDialogOpen: boolean;
	openCategorySheet: (categoryId: number) => void;
	drillIntoCategory: (categoryId: number) => void;
	openServiceDirect: (
		serviceCatalogId: number,
		initialTab?: ClinicServiceDetailTab,
	) => void;
	drillIntoService: (
		serviceCatalogId: number,
		initialTab?: ClinicServiceDetailTab,
	) => void;
	requestNavigateBackInSheet: () => void;
	handleSheetOpenChange: (nextOpen: boolean) => void;
	forcePopOrCloseAfterSave: () => void;
	completeDetailEditSave: () => void;
	confirmDiscardDetail: () => void;
	handleDiscardDialogOpenChange: (nextOpen: boolean) => void;
}

const ClinicServicesBrowserContext =
	createContext<ClinicServicesBrowserContextValue | null>(null);

export function ClinicServicesBrowserProvider({
	children,
}: {
	children: ReactNode;
}) {
	const { data: categoryTree } = useSuspenseQuery(listServiceCategoriesQuery());
	const categories = useMemo(
		() => flattenServiceCategoryTree(categoryTree),
		[categoryTree],
	);
	const { data: catalogs } = useSuspenseQuery(listServiceCatalogsQuery());
	const { data: prices } = useSuspenseQuery(listServicePricesQuery());

	const [searchQuery, setSearchQuery] = useState("");
	const [statusFilter, setStatusFilter] =
		useState<ClinicServiceStatusFilter>("ALL");
	const debouncedSearch = useDebouncedValue(searchQuery, 180);

	const [sheetOpen, setSheetOpen] = useState(false);
	const [viewStack, setViewStack] = useState<
		readonly ClinicServicesSheetView[]
	>([]);
	const [activeServiceTab, setActiveServiceTabState] =
		useState<ClinicServiceDetailTab>("details");
	const [isDetailFormDirty, setIsDetailFormDirty] = useState(false);
	const [isDetailFormPending, setIsDetailFormPending] = useState(false);
	const [isDetailFormEditing, setIsDetailFormEditing] = useState(false);
	const [isPricingRevisionOpen, setIsPricingRevisionOpen] = useState(false);
	const [serviceEditResetNonce, setServiceEditResetNonce] = useState(0);
	const [activatePromptServiceId, setActivatePromptServiceId] = useState<
		number | null
	>(null);
	const [editingPriceId, setEditingPriceId] = useState<number | null>(null);
	const [deleteTargetCategoryId, setDeleteTargetCategoryId] = useState<
		number | null
	>(null);
	const [categoryDialog, setCategoryDialog] =
		useState<ClinicServicesCategoryDialogState | null>(null);
	const [pendingGuardAction, setPendingGuardAction] =
		useState<PendingGuardAction | null>(null);

	const openActivatePrompt = useCallback((serviceCatalogId: number) => {
		setActivatePromptServiceId(serviceCatalogId);
	}, []);

	const closeActivatePrompt = useCallback(() => {
		setActivatePromptServiceId(null);
	}, []);

	const openEditPriceDialog = useCallback((servicePriceId: number) => {
		setEditingPriceId(servicePriceId);
	}, []);

	const closeEditPriceDialog = useCallback(() => {
		setEditingPriceId(null);
	}, []);

	const openDeleteCategoryDialog = useCallback((categoryId: number) => {
		setDeleteTargetCategoryId(categoryId);
	}, []);

	const closeDeleteCategoryDialog = useCallback(() => {
		setDeleteTargetCategoryId(null);
	}, []);

	const openCreateCategoryDialog = useCallback(
		(
			source: "detail-sheet" | "create-wizard",
			defaultParentCategoryId: number | null = null,
		) => {
			setCategoryDialog({
				mode: "create",
				source,
				defaultParentCategoryId,
			});
		},
		[],
	);

	const openEditCategoryDialog = useCallback((categoryId: number) => {
		setCategoryDialog({
			mode: "edit",
			categoryId,
		});
	}, []);

	const closeCategoryDialog = useCallback(() => {
		setCategoryDialog(null);
	}, []);

	const setActiveServiceTab = useCallback((tab: ClinicServiceDetailTab) => {
		setIsDetailFormDirty(false);
		setIsDetailFormPending(false);
		setIsDetailFormEditing(false);
		setIsPricingRevisionOpen(false);
		setEditingPriceId(null);
		setActiveServiceTabState(tab);
	}, []);

	const triggerServiceEditReset = useCallback(() => {
		setServiceEditResetNonce((prev) => prev + 1);
	}, []);

	const browserData = useMemo(
		() =>
			buildClinicServiceBrowserData({
				categories,
				catalogs,
				prices,
				searchQuery: debouncedSearch,
				statusFilter,
			}),
		[categories, catalogs, prices, debouncedSearch, statusFilter],
	);

	const {
		hasExpandableCategories,
		areAllVisibleExpanded,
		isCategoryExpanded,
		setCategoryExpanded,
		expandCategory,
		toggleExpandAllVisible,
	} = useExpandedServiceCategories({
		rootNodes: browserData.rootNodes,
		debouncedSearchQuery: debouncedSearch,
		isSearching: browserData.isSearching,
		statusFilter,
	});

	const currentView =
		viewStack.length > 0 ? viewStack[viewStack.length - 1] : null;
	const canGoBack = viewStack.length > 1;

	const openCategorySheet = useCallback((categoryId: number) => {
		setIsDetailFormDirty(false);
		setIsDetailFormPending(false);
		setIsDetailFormEditing(false);
		setIsPricingRevisionOpen(false);
		setActivatePromptServiceId(null);
		setEditingPriceId(null);
		setPendingGuardAction(null);
		setViewStack([{ kind: "category-services", categoryId }]);
		setSheetOpen(true);
	}, []);

	const drillIntoCategory = useCallback((categoryId: number) => {
		setIsDetailFormDirty(false);
		setIsDetailFormPending(false);
		setIsDetailFormEditing(false);
		setIsPricingRevisionOpen(false);
		setActivatePromptServiceId(null);
		setEditingPriceId(null);
		setPendingGuardAction(null);
		setViewStack((prev) => [
			...prev,
			{ kind: "category-services", categoryId },
		]);
	}, []);

	const openServiceDirect = useCallback(
		(
			serviceCatalogId: number,
			initialTab: ClinicServiceDetailTab = "details",
		) => {
			setIsDetailFormDirty(false);
			setIsDetailFormPending(false);
			setIsDetailFormEditing(false);
			setIsPricingRevisionOpen(false);
			setActivatePromptServiceId(null);
			setEditingPriceId(null);
			setPendingGuardAction(null);
			setActiveServiceTabState(initialTab);
			setViewStack([{ kind: "service-detail", serviceCatalogId }]);
			setSheetOpen(true);
		},
		[],
	);

	const drillIntoService = useCallback(
		(
			serviceCatalogId: number,
			initialTab: ClinicServiceDetailTab = "details",
		) => {
			setIsDetailFormDirty(false);
			setIsDetailFormPending(false);
			setIsDetailFormEditing(false);
			setIsPricingRevisionOpen(false);
			setActiveServiceTabState(initialTab);
			setViewStack((prev) => [
				...prev,
				{ kind: "service-detail", serviceCatalogId },
			]);
		},
		[],
	);

	const performClose = useCallback(() => {
		setIsDetailFormDirty(false);
		setIsDetailFormPending(false);
		setIsDetailFormEditing(false);
		setIsPricingRevisionOpen(false);
		setActivatePromptServiceId(null);
		setEditingPriceId(null);
		setDeleteTargetCategoryId(null);
		setCategoryDialog((prev) =>
			prev?.mode === "create" && prev.source === "create-wizard" ? prev : null,
		);
		setPendingGuardAction(null);
		setSheetOpen(false);
		setViewStack([]);
	}, []);

	const performBack = useCallback(() => {
		setIsDetailFormDirty(false);
		setIsDetailFormPending(false);
		setIsDetailFormEditing(false);
		setIsPricingRevisionOpen(false);
		setActivatePromptServiceId(null);
		setEditingPriceId(null);
		setDeleteTargetCategoryId(null);
		setCategoryDialog((prev) =>
			prev?.mode === "create" && prev.source === "create-wizard" ? prev : null,
		);
		setPendingGuardAction(null);
		setViewStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
	}, []);

	const completeCategoryDelete = useCallback((deletedCategoryId: number) => {
		setIsDetailFormDirty(false);
		setIsDetailFormPending(false);
		setIsDetailFormEditing(false);
		setIsPricingRevisionOpen(false);
		setActivatePromptServiceId(null);
		setEditingPriceId(null);
		setDeleteTargetCategoryId(null);
		setCategoryDialog((prev) =>
			prev?.mode === "edit" && prev.categoryId === deletedCategoryId
				? null
				: prev,
		);
		setPendingGuardAction(null);
		setViewStack((prev) => {
			const remaining = prev.filter(
				(view) =>
					!(
						view.kind === "category-services" &&
						view.categoryId === deletedCategoryId
					),
			);
			if (remaining.length === 0) {
				setSheetOpen(false);
			}
			return remaining;
		});
	}, []);

	const requestNavigateBackInSheet = useCallback(() => {
		if (!canGoBack) {
			if (isDetailFormDirty) {
				setPendingGuardAction({ kind: "close" });
				return;
			}
			performClose();
			return;
		}
		if (isDetailFormDirty) {
			setPendingGuardAction({ kind: "back" });
			return;
		}
		performBack();
	}, [canGoBack, isDetailFormDirty, performBack, performClose]);

	const handleSheetOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (nextOpen) {
				setSheetOpen(true);
				return;
			}
			if (isDetailFormDirty) {
				setPendingGuardAction({ kind: "close" });
				return;
			}
			performClose();
		},
		[isDetailFormDirty, performClose],
	);

	const requestCancelDetailEdit = useCallback(() => {
		if (isDetailFormDirty) {
			setPendingGuardAction({ kind: "cancel-edit" });
			return;
		}
		setServiceEditResetNonce((prev) => prev + 1);
		setIsDetailFormEditing(false);
	}, [isDetailFormDirty]);

	const forcePopOrCloseAfterSave = useCallback(() => {
		setIsDetailFormDirty(false);
		setIsDetailFormPending(false);
		setIsDetailFormEditing(false);
		setIsPricingRevisionOpen(false);
		setPendingGuardAction(null);
		if (viewStack.length > 1) {
			setViewStack((prev) => prev.slice(0, -1));
		} else {
			setSheetOpen(false);
			setViewStack([]);
		}
	}, [viewStack.length]);

	const completeDetailEditSave = useCallback(() => {
		setIsDetailFormDirty(false);
		setIsDetailFormPending(false);
		setIsDetailFormEditing(false);
		setPendingGuardAction(null);
	}, []);

	const confirmDiscardDetail = useCallback(() => {
		if (pendingGuardAction?.kind === "cancel-edit") {
			setServiceEditResetNonce((prev) => prev + 1);
			setIsDetailFormDirty(false);
			setIsDetailFormEditing(false);
			setPendingGuardAction(null);
			return;
		}
		if (pendingGuardAction?.kind === "back") {
			performBack();
		} else {
			performClose();
		}
	}, [pendingGuardAction, performBack, performClose]);

	const handleDiscardDialogOpenChange = useCallback((nextOpen: boolean) => {
		if (!nextOpen) {
			setPendingGuardAction(null);
		}
	}, []);

	const value = useMemo<ClinicServicesBrowserContextValue>(
		() => ({
			categories,
			catalogs,
			prices,
			searchQuery,
			setSearchQuery,
			statusFilter,
			setStatusFilter,
			browserData,
			hasExpandableCategories,
			areAllVisibleExpanded,
			isCategoryExpanded,
			setCategoryExpanded,
			expandCategory,
			toggleExpandAllVisible,
			sheetOpen,
			viewStack,
			currentView,
			canGoBack,
			activeServiceTab,
			setActiveServiceTab,
			isDetailFormDirty,
			setIsDetailFormDirty,
			isDetailFormPending,
			setIsDetailFormPending,
			isDetailFormEditing,
			setIsDetailFormEditing,
			isPricingRevisionOpen,
			setIsPricingRevisionOpen,
			serviceEditResetNonce,
			triggerServiceEditReset,
			requestCancelDetailEdit,
			activatePromptServiceId,
			openActivatePrompt,
			closeActivatePrompt,
			editingPriceId,
			openEditPriceDialog,
			closeEditPriceDialog,
			deleteTargetCategoryId,
			openDeleteCategoryDialog,
			closeDeleteCategoryDialog,
			completeCategoryDelete,
			categoryDialog,
			openCreateCategoryDialog,
			openEditCategoryDialog,
			closeCategoryDialog,
			isDiscardDialogOpen: pendingGuardAction !== null,
			openCategorySheet,
			drillIntoCategory,
			openServiceDirect,
			drillIntoService,
			requestNavigateBackInSheet,
			handleSheetOpenChange,
			forcePopOrCloseAfterSave,
			completeDetailEditSave,
			confirmDiscardDetail,
			handleDiscardDialogOpenChange,
		}),
		[
			categories,
			catalogs,
			prices,
			searchQuery,
			statusFilter,
			browserData,
			hasExpandableCategories,
			areAllVisibleExpanded,
			isCategoryExpanded,
			setCategoryExpanded,
			expandCategory,
			toggleExpandAllVisible,
			sheetOpen,
			viewStack,
			currentView,
			canGoBack,
			activeServiceTab,
			setActiveServiceTab,
			isDetailFormDirty,
			isDetailFormPending,
			isDetailFormEditing,
			isPricingRevisionOpen,
			serviceEditResetNonce,
			triggerServiceEditReset,
			requestCancelDetailEdit,
			activatePromptServiceId,
			openActivatePrompt,
			closeActivatePrompt,
			editingPriceId,
			openEditPriceDialog,
			closeEditPriceDialog,
			deleteTargetCategoryId,
			openDeleteCategoryDialog,
			closeDeleteCategoryDialog,
			completeCategoryDelete,
			categoryDialog,
			openCreateCategoryDialog,
			openEditCategoryDialog,
			closeCategoryDialog,
			pendingGuardAction,
			openCategorySheet,
			drillIntoCategory,
			openServiceDirect,
			drillIntoService,
			requestNavigateBackInSheet,
			handleSheetOpenChange,
			forcePopOrCloseAfterSave,
			completeDetailEditSave,
			confirmDiscardDetail,
			handleDiscardDialogOpenChange,
		],
	);

	return (
		<ClinicServicesBrowserContext.Provider value={value}>
			{children}
		</ClinicServicesBrowserContext.Provider>
	);
}

export function useClinicServicesBrowserContext(): ClinicServicesBrowserContextValue {
	const context = useContext(ClinicServicesBrowserContext);
	if (!context) {
		throw new Error(
			"useClinicServicesBrowserContext must be used inside ClinicServicesBrowserProvider",
		);
	}
	return context;
}
