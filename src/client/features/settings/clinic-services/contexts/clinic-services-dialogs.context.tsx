import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import type { ClinicServicesCategoryDialogState } from "../models/clinic-services.model";

interface ClinicServicesDialogsStateContextValue {
	activatePromptServiceId: number | null;
	editingPriceId: number | null;
	deleteTargetCategoryId: number | null;
	categoryDialog: ClinicServicesCategoryDialogState | null;
}

interface ClinicServicesDialogsActionsContextValue {
	openActivatePrompt: (serviceCatalogId: number) => void;
	closeActivatePrompt: () => void;
	openEditPriceDialog: (servicePriceId: number) => void;
	closeEditPriceDialog: () => void;
	openDeleteCategoryDialog: (categoryId: number) => void;
	closeDeleteCategoryDialog: () => void;
	openCreateCategoryDialog: (
		source: "detail-sheet" | "create-wizard",
		defaultParentCategoryId?: number | null,
	) => void;
	openEditCategoryDialog: (categoryId: number) => void;
	closeCategoryDialog: () => void;
	closeCategoryDialogIfMatches: (deletedCategoryId: number) => void;
	closeDetailScopedDialogs: (options?: {
		readonly includeDeleteAndCategory?: boolean;
	}) => void;
}

const ClinicServicesDialogsStateContext =
	createContext<ClinicServicesDialogsStateContextValue | null>(null);
const ClinicServicesDialogsActionsContext =
	createContext<ClinicServicesDialogsActionsContextValue | null>(null);

export function ClinicServicesDialogsProvider({
	children,
}: {
	children: ReactNode;
}) {
	const [activatePromptServiceId, setActivatePromptServiceId] = useState<
		number | null
	>(null);
	const [editingPriceId, setEditingPriceId] = useState<number | null>(null);
	const [deleteTargetCategoryId, setDeleteTargetCategoryId] = useState<
		number | null
	>(null);
	const [categoryDialog, setCategoryDialog] =
		useState<ClinicServicesCategoryDialogState | null>(null);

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

	const closeCategoryDialogIfMatches = useCallback(
		(deletedCategoryId: number) => {
			setActivatePromptServiceId(null);
			setEditingPriceId(null);
			setDeleteTargetCategoryId(null);
			setCategoryDialog((prev) =>
				prev?.mode === "edit" && prev.categoryId === deletedCategoryId
					? null
					: prev,
			);
		},
		[],
	);

	const closeDetailScopedDialogs = useCallback(
		(options?: { readonly includeDeleteAndCategory?: boolean }) => {
			setActivatePromptServiceId(null);
			setEditingPriceId(null);
			if (options?.includeDeleteAndCategory) {
				setDeleteTargetCategoryId(null);
				setCategoryDialog((prev) =>
					prev?.mode === "create" && prev.source === "create-wizard"
						? prev
						: null,
				);
			}
		},
		[],
	);

	const stateValue = useMemo<ClinicServicesDialogsStateContextValue>(
		() => ({
			activatePromptServiceId,
			editingPriceId,
			deleteTargetCategoryId,
			categoryDialog,
		}),
		[
			activatePromptServiceId,
			editingPriceId,
			deleteTargetCategoryId,
			categoryDialog,
		],
	);

	const actionsValue = useMemo<ClinicServicesDialogsActionsContextValue>(
		() => ({
			openActivatePrompt,
			closeActivatePrompt,
			openEditPriceDialog,
			closeEditPriceDialog,
			openDeleteCategoryDialog,
			closeDeleteCategoryDialog,
			openCreateCategoryDialog,
			openEditCategoryDialog,
			closeCategoryDialog,
			closeCategoryDialogIfMatches,
			closeDetailScopedDialogs,
		}),
		[
			openActivatePrompt,
			closeActivatePrompt,
			openEditPriceDialog,
			closeEditPriceDialog,
			openDeleteCategoryDialog,
			closeDeleteCategoryDialog,
			openCreateCategoryDialog,
			openEditCategoryDialog,
			closeCategoryDialog,
			closeCategoryDialogIfMatches,
			closeDetailScopedDialogs,
		],
	);

	return (
		<ClinicServicesDialogsActionsContext.Provider value={actionsValue}>
			<ClinicServicesDialogsStateContext.Provider value={stateValue}>
				{children}
			</ClinicServicesDialogsStateContext.Provider>
		</ClinicServicesDialogsActionsContext.Provider>
	);
}

export function useClinicServicesDialogsStateContext(): ClinicServicesDialogsStateContextValue {
	const context = useContext(ClinicServicesDialogsStateContext);
	if (!context) {
		throw new Error(
			"useClinicServicesDialogsStateContext must be used inside ClinicServicesDialogsProvider",
		);
	}
	return context;
}

export function useClinicServicesDialogsActionsContext(): ClinicServicesDialogsActionsContextValue {
	const context = useContext(ClinicServicesDialogsActionsContext);
	if (!context) {
		throw new Error(
			"useClinicServicesDialogsActionsContext must be used inside ClinicServicesDialogsProvider",
		);
	}
	return context;
}
