import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import type {
	ClinicServiceDetailTab,
	ClinicServicesSheetView,
} from "../models/clinic-services.model";
import { useClinicServicesDetailEditActionsContext } from "./clinic-services-detail-edit-state.context";
import { useClinicServicesDialogsActionsContext } from "./clinic-services-dialogs.context";

type PendingGuardAction =
	| { readonly kind: "close" }
	| { readonly kind: "back" }
	| { readonly kind: "cancel-edit" };

interface ClinicServicesSheetContextValue {
	sheetOpen: boolean;
	viewStack: readonly ClinicServicesSheetView[];
	currentView: ClinicServicesSheetView | null;
	canGoBack: boolean;
	activeServiceTab: ClinicServiceDetailTab;
	setActiveServiceTab: (tab: ClinicServiceDetailTab) => void;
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
	removeDeletedCategoryFromStack: (deletedCategoryId: number) => void;
	requestCancelDetailEdit: () => void;
	requestNavigateBackInSheet: () => void;
	handleSheetOpenChange: (nextOpen: boolean) => void;
	forcePopOrCloseAfterSave: () => void;
	completeDetailEditSave: () => void;
	confirmDiscardDetail: () => void;
	handleDiscardDialogOpenChange: (nextOpen: boolean) => void;
}

const ClinicServicesSheetContext =
	createContext<ClinicServicesSheetContextValue | null>(null);

export function ClinicServicesSheetProvider({
	children,
}: {
	children: ReactNode;
}) {
	const {
		getIsDetailFormDirty,
		setIsDetailFormDirty,
		setIsDetailFormPending,
		setIsDetailFormEditing,
		setIsPricingRevisionOpen,
		triggerServiceEditReset,
		resetDetailEditFlags,
	} = useClinicServicesDetailEditActionsContext();
	const { closeEditPriceDialog, closeDetailScopedDialogs } =
		useClinicServicesDialogsActionsContext();

	const [sheetOpen, setSheetOpen] = useState(false);
	const [viewStack, setViewStack] = useState<
		readonly ClinicServicesSheetView[]
	>([]);
	const [activeServiceTab, setActiveServiceTabState] =
		useState<ClinicServiceDetailTab>("details");
	const [pendingGuardAction, setPendingGuardAction] =
		useState<PendingGuardAction | null>(null);

	const viewStackLengthRef = useRef(0);
	viewStackLengthRef.current = viewStack.length;
	const pendingGuardActionRef = useRef<PendingGuardAction | null>(null);
	pendingGuardActionRef.current = pendingGuardAction;

	const currentView =
		viewStack.length > 0 ? viewStack[viewStack.length - 1] : null;
	const canGoBack = viewStack.length > 1;

	const setActiveServiceTab = useCallback(
		(tab: ClinicServiceDetailTab) => {
			resetDetailEditFlags();
			closeEditPriceDialog();
			setActiveServiceTabState(tab);
		},
		[closeEditPriceDialog, resetDetailEditFlags],
	);

	const openCategorySheet = useCallback(
		(categoryId: number) => {
			resetDetailEditFlags();
			closeDetailScopedDialogs();
			setPendingGuardAction(null);
			setViewStack([{ kind: "category-services", categoryId }]);
			setSheetOpen(true);
		},
		[closeDetailScopedDialogs, resetDetailEditFlags],
	);

	const drillIntoCategory = useCallback(
		(categoryId: number) => {
			resetDetailEditFlags();
			closeDetailScopedDialogs();
			setPendingGuardAction(null);
			setViewStack((prev) => [
				...prev,
				{ kind: "category-services", categoryId },
			]);
		},
		[closeDetailScopedDialogs, resetDetailEditFlags],
	);

	const openServiceDirect = useCallback(
		(
			serviceCatalogId: number,
			initialTab: ClinicServiceDetailTab = "details",
		) => {
			resetDetailEditFlags();
			closeDetailScopedDialogs();
			setPendingGuardAction(null);
			setActiveServiceTabState(initialTab);
			setViewStack([{ kind: "service-detail", serviceCatalogId }]);
			setSheetOpen(true);
		},
		[closeDetailScopedDialogs, resetDetailEditFlags],
	);

	const drillIntoService = useCallback(
		(
			serviceCatalogId: number,
			initialTab: ClinicServiceDetailTab = "details",
		) => {
			resetDetailEditFlags();
			setActiveServiceTabState(initialTab);
			setViewStack((prev) => [
				...prev,
				{ kind: "service-detail", serviceCatalogId },
			]);
		},
		[resetDetailEditFlags],
	);

	const performClose = useCallback(() => {
		resetDetailEditFlags();
		closeDetailScopedDialogs({ includeDeleteAndCategory: true });
		setPendingGuardAction(null);
		setSheetOpen(false);
		setViewStack([]);
	}, [closeDetailScopedDialogs, resetDetailEditFlags]);

	const performBack = useCallback(() => {
		resetDetailEditFlags();
		closeDetailScopedDialogs({ includeDeleteAndCategory: true });
		setPendingGuardAction(null);
		setViewStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
	}, [closeDetailScopedDialogs, resetDetailEditFlags]);

	const removeDeletedCategoryFromStack = useCallback(
		(deletedCategoryId: number) => {
			resetDetailEditFlags();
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
		},
		[resetDetailEditFlags],
	);

	const requestNavigateBackInSheet = useCallback(() => {
		if (viewStackLengthRef.current <= 1) {
			if (getIsDetailFormDirty()) {
				setPendingGuardAction({ kind: "close" });
				return;
			}
			performClose();
			return;
		}
		if (getIsDetailFormDirty()) {
			setPendingGuardAction({ kind: "back" });
			return;
		}
		performBack();
	}, [getIsDetailFormDirty, performBack, performClose]);

	const handleSheetOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (nextOpen) {
				setSheetOpen(true);
				return;
			}
			if (getIsDetailFormDirty()) {
				setPendingGuardAction({ kind: "close" });
				return;
			}
			performClose();
		},
		[getIsDetailFormDirty, performClose],
	);

	const requestCancelDetailEdit = useCallback(() => {
		if (getIsDetailFormDirty()) {
			setPendingGuardAction({ kind: "cancel-edit" });
			return;
		}
		triggerServiceEditReset();
		setIsDetailFormEditing(false);
	}, [getIsDetailFormDirty, setIsDetailFormEditing, triggerServiceEditReset]);

	const forcePopOrCloseAfterSave = useCallback(() => {
		resetDetailEditFlags();
		setIsPricingRevisionOpen(false);
		setPendingGuardAction(null);
		if (viewStackLengthRef.current > 1) {
			setViewStack((prev) => prev.slice(0, -1));
		} else {
			setSheetOpen(false);
			setViewStack([]);
		}
	}, [resetDetailEditFlags, setIsPricingRevisionOpen]);

	const completeDetailEditSave = useCallback(() => {
		setIsDetailFormDirty(false);
		setIsDetailFormPending(false);
		setIsDetailFormEditing(false);
		setPendingGuardAction(null);
	}, [setIsDetailFormDirty, setIsDetailFormEditing, setIsDetailFormPending]);

	const confirmDiscardDetail = useCallback(() => {
		const currentAction = pendingGuardActionRef.current;
		if (currentAction?.kind === "cancel-edit") {
			triggerServiceEditReset();
			setIsDetailFormDirty(false);
			setIsDetailFormEditing(false);
			setPendingGuardAction(null);
			return;
		}
		if (currentAction?.kind === "back") {
			performBack();
		} else {
			performClose();
		}
	}, [
		performBack,
		performClose,
		setIsDetailFormDirty,
		setIsDetailFormEditing,
		triggerServiceEditReset,
	]);

	const handleDiscardDialogOpenChange = useCallback((nextOpen: boolean) => {
		if (!nextOpen) {
			setPendingGuardAction(null);
		}
	}, []);

	const value = useMemo<ClinicServicesSheetContextValue>(
		() => ({
			sheetOpen,
			viewStack,
			currentView,
			canGoBack,
			activeServiceTab,
			setActiveServiceTab,
			isDiscardDialogOpen: pendingGuardAction !== null,
			openCategorySheet,
			drillIntoCategory,
			openServiceDirect,
			drillIntoService,
			removeDeletedCategoryFromStack,
			requestCancelDetailEdit,
			requestNavigateBackInSheet,
			handleSheetOpenChange,
			forcePopOrCloseAfterSave,
			completeDetailEditSave,
			confirmDiscardDetail,
			handleDiscardDialogOpenChange,
		}),
		[
			sheetOpen,
			viewStack,
			currentView,
			canGoBack,
			activeServiceTab,
			setActiveServiceTab,
			pendingGuardAction,
			openCategorySheet,
			drillIntoCategory,
			openServiceDirect,
			drillIntoService,
			removeDeletedCategoryFromStack,
			requestCancelDetailEdit,
			requestNavigateBackInSheet,
			handleSheetOpenChange,
			forcePopOrCloseAfterSave,
			completeDetailEditSave,
			confirmDiscardDetail,
			handleDiscardDialogOpenChange,
		],
	);

	return (
		<ClinicServicesSheetContext.Provider value={value}>
			{children}
		</ClinicServicesSheetContext.Provider>
	);
}

export function useClinicServicesSheetContext(): ClinicServicesSheetContextValue {
	const context = useContext(ClinicServicesSheetContext);
	if (!context) {
		throw new Error(
			"useClinicServicesSheetContext must be used inside ClinicServicesSheetProvider",
		);
	}
	return context;
}
