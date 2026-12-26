import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { CategoryListNode } from "../helpers/clinic-services.helper";

interface ClinicServicesCategorySortRootItemValue {
	readonly node: CategoryListNode;
	readonly canReorderRoot: boolean;
	readonly canReorderChildren: boolean;
	readonly isExpanded: boolean;
	readonly isTemporarilyCollapsedForDrag: boolean;
	readonly onOpenCategory: (categoryId: number) => void;
	readonly onCategoryOpenChange: (
		categoryId: number,
		nextOpen: boolean,
	) => void;
	readonly onReorderChildren: (
		parentCategoryId: number,
		orderedCategoryIds: number[],
		onSettled?: () => void,
	) => void;
}

const ClinicServicesCategorySortRootItemContext =
	createContext<ClinicServicesCategorySortRootItemValue | null>(null);

interface ClinicServicesCategorySortRootItemProviderProps {
	readonly value: ClinicServicesCategorySortRootItemValue;
	readonly children: ReactNode;
}

export function ClinicServicesCategorySortRootItemProvider({
	value,
	children,
}: ClinicServicesCategorySortRootItemProviderProps) {
	return (
		<ClinicServicesCategorySortRootItemContext.Provider value={value}>
			{children}
		</ClinicServicesCategorySortRootItemContext.Provider>
	);
}

export function useClinicServicesCategorySortRootItemContext(): ClinicServicesCategorySortRootItemValue {
	const context = useContext(ClinicServicesCategorySortRootItemContext);
	if (!context) {
		throw new Error(
			"useClinicServicesCategorySortRootItemContext must be used inside ClinicServicesCategorySortRootItemProvider",
		);
	}
	return context;
}

interface ClinicServicesCategorySortChildItemValue {
	readonly node: CategoryListNode;
	readonly parentCategoryId: number;
	readonly canReorderChild: boolean;
	readonly onOpenCategory: (categoryId: number) => void;
}

const ClinicServicesCategorySortChildItemContext =
	createContext<ClinicServicesCategorySortChildItemValue | null>(null);

interface ClinicServicesCategorySortChildItemProviderProps {
	readonly value: ClinicServicesCategorySortChildItemValue;
	readonly children: ReactNode;
}

export function ClinicServicesCategorySortChildItemProvider({
	value,
	children,
}: ClinicServicesCategorySortChildItemProviderProps) {
	return (
		<ClinicServicesCategorySortChildItemContext.Provider value={value}>
			{children}
		</ClinicServicesCategorySortChildItemContext.Provider>
	);
}

export function useClinicServicesCategorySortChildItemContext(): ClinicServicesCategorySortChildItemValue {
	const context = useContext(ClinicServicesCategorySortChildItemContext);
	if (!context) {
		throw new Error(
			"useClinicServicesCategorySortChildItemContext must be used inside ClinicServicesCategorySortChildItemProvider",
		);
	}
	return context;
}

interface ClinicServicesCategorySortRootOverlayValue {
	readonly node: CategoryListNode;
}

const ClinicServicesCategorySortRootOverlayContext =
	createContext<ClinicServicesCategorySortRootOverlayValue | null>(null);

interface ClinicServicesCategorySortRootOverlayProviderProps {
	readonly value: ClinicServicesCategorySortRootOverlayValue;
	readonly children: ReactNode;
}

export function ClinicServicesCategorySortRootOverlayProvider({
	value,
	children,
}: ClinicServicesCategorySortRootOverlayProviderProps) {
	return (
		<ClinicServicesCategorySortRootOverlayContext.Provider value={value}>
			{children}
		</ClinicServicesCategorySortRootOverlayContext.Provider>
	);
}

export function useClinicServicesCategorySortRootOverlayContext(): ClinicServicesCategorySortRootOverlayValue {
	const context = useContext(ClinicServicesCategorySortRootOverlayContext);
	if (!context) {
		throw new Error(
			"useClinicServicesCategorySortRootOverlayContext must be used inside ClinicServicesCategorySortRootOverlayProvider",
		);
	}
	return context;
}

interface ClinicServicesCategorySortChildOverlayValue {
	readonly node: CategoryListNode;
}

const ClinicServicesCategorySortChildOverlayContext =
	createContext<ClinicServicesCategorySortChildOverlayValue | null>(null);

interface ClinicServicesCategorySortChildOverlayProviderProps {
	readonly value: ClinicServicesCategorySortChildOverlayValue;
	readonly children: ReactNode;
}

export function ClinicServicesCategorySortChildOverlayProvider({
	value,
	children,
}: ClinicServicesCategorySortChildOverlayProviderProps) {
	return (
		<ClinicServicesCategorySortChildOverlayContext.Provider value={value}>
			{children}
		</ClinicServicesCategorySortChildOverlayContext.Provider>
	);
}

export function useClinicServicesCategorySortChildOverlayContext(): ClinicServicesCategorySortChildOverlayValue {
	const context = useContext(ClinicServicesCategorySortChildOverlayContext);
	if (!context) {
		throw new Error(
			"useClinicServicesCategorySortChildOverlayContext must be used inside ClinicServicesCategorySortChildOverlayProvider",
		);
	}
	return context;
}
