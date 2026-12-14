import { useEffect, useRef } from "react";

export interface UseRouteModalSyncOptions {
	readonly openAddNewForm?: boolean;
	readonly editId?: number;
	readonly isOpen: boolean;
	readonly openCreate: () => void;
	readonly openEdit: (id: number) => void;
	readonly setIsOpen: (open: boolean) => void;
	readonly clearUrlParams: () => void;
}

/**
 * Keeps deep-linked modal URL query parameters (`?openAddNewForm`, `?edit*Id`)
 * synchronized with local form controller state without subscribing the controller itself to `useSearch`.
 */
export function useRouteModalSync({
	openAddNewForm,
	editId,
	isOpen,
	openCreate,
	openEdit,
	setIsOpen,
	clearUrlParams,
}: UseRouteModalSyncOptions): void {
	const urlKey =
		editId !== undefined ? `edit:${editId}` : openAddNewForm ? "create" : null;

	const lastSyncedUrlKeyRef = useRef<string | null>(null);
	const wasOpenRef = useRef(false);

	useEffect(() => {
		if (urlKey === lastSyncedUrlKeyRef.current) {
			return;
		}
		lastSyncedUrlKeyRef.current = urlKey;

		if (editId !== undefined) {
			openEdit(editId);
			return;
		}
		if (openAddNewForm) {
			openCreate();
			return;
		}
		setIsOpen(false);
	}, [editId, openAddNewForm, openCreate, openEdit, setIsOpen, urlKey]);

	useEffect(() => {
		const closedAfterOpen = wasOpenRef.current && !isOpen;
		wasOpenRef.current = isOpen;

		if (!closedAfterOpen) {
			return;
		}
		if (!openAddNewForm && editId === undefined) {
			return;
		}

		lastSyncedUrlKeyRef.current = null;
		clearUrlParams();
	}, [clearUrlParams, editId, isOpen, openAddNewForm]);
}
