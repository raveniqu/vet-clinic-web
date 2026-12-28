import { useLocation } from "@tanstack/react-router";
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
import type { ReceptionSearchScope } from "#/client/features/reception-search/helpers/reception-search.helper";

interface ReceptionSearchContextValue {
	isOpen: boolean;
	query: string;
	scope: ReceptionSearchScope;
	activeIndex: number;
	searchInputRef: RefObject<HTMLInputElement | null>;
	listContainerRef: RefObject<HTMLDivElement | null>;
	openSearch: () => void;
	closeSearch: () => void;
	setSearchOpen: (nextOpen: boolean) => void;
	setQuery: (nextQuery: string) => void;
	setScope: (nextScope: ReceptionSearchScope) => void;
	setActiveIndex: (nextIndex: number) => void;
	resetSearchState: () => void;
}

const ReceptionSearchContext =
	createContext<ReceptionSearchContextValue | null>(null);

function resolveDefaultScope(pathname: string): ReceptionSearchScope {
	return pathname.startsWith("/queues") ? "QUEUES" : "APPOINTMENTS";
}

export function ReceptionSearchProvider({ children }: { children: ReactNode }) {
	const location = useLocation();
	const defaultScope = resolveDefaultScope(location.pathname);

	const [isOpen, setIsOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [scope, setScope] = useState<ReceptionSearchScope>(defaultScope);
	const [activeIndex, setActiveIndex] = useState(0);

	const searchInputRef = useRef<HTMLInputElement | null>(null);
	const listContainerRef = useRef<HTMLDivElement | null>(null);
	const defaultScopeRef = useRef<ReceptionSearchScope>(defaultScope);
	defaultScopeRef.current = defaultScope;

	const resetSearchState = useCallback(() => {
		setQuery("");
		setScope(defaultScopeRef.current);
		setActiveIndex(0);
	}, []);

	const openSearch = useCallback(() => {
		setQuery("");
		setScope(defaultScopeRef.current);
		setActiveIndex(0);
		setIsOpen(true);
	}, []);

	const closeSearch = useCallback(() => {
		setIsOpen(false);
		resetSearchState();
	}, [resetSearchState]);

	const setSearchOpen = useCallback(
		(nextOpen: boolean) => {
			if (nextOpen) {
				setQuery("");
				setScope(defaultScopeRef.current);
				setActiveIndex(0);
				setIsOpen(true);
				return;
			}
			setIsOpen(false);
			resetSearchState();
		},
		[resetSearchState],
	);

	useEffect(() => {
		if (!isOpen) return;
		const frameId = requestAnimationFrame(() => {
			searchInputRef.current?.focus();
		});
		return () => cancelAnimationFrame(frameId);
	}, [isOpen]);

	useEffect(() => {
		const handleGlobalKeyDown = (event: KeyboardEvent) => {
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				setSearchOpen(!isOpen);
			}
		};

		window.addEventListener("keydown", handleGlobalKeyDown);
		return () => {
			window.removeEventListener("keydown", handleGlobalKeyDown);
		};
	}, [isOpen, setSearchOpen]);

	const value = useMemo<ReceptionSearchContextValue>(
		() => ({
			isOpen,
			query,
			scope,
			activeIndex,
			searchInputRef,
			listContainerRef,
			openSearch,
			closeSearch,
			setSearchOpen,
			setQuery,
			setScope,
			setActiveIndex,
			resetSearchState,
		}),
		[
			activeIndex,
			closeSearch,
			isOpen,
			openSearch,
			query,
			resetSearchState,
			scope,
			setSearchOpen,
		],
	);

	return (
		<ReceptionSearchContext.Provider value={value}>
			{children}
		</ReceptionSearchContext.Provider>
	);
}

export function useReceptionSearchContext() {
	const context = useContext(ReceptionSearchContext);
	if (!context) {
		throw new Error(
			"useReceptionSearchContext must be used within <ReceptionSearchProvider />",
		);
	}
	return context;
}
