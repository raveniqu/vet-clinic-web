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
import type { DashboardSearchScope } from "#/client/features/appointments/helpers/dashboard-search.helper";

interface DashboardSearchContextValue {
	isOpen: boolean;
	query: string;
	scope: DashboardSearchScope;
	activeIndex: number;
	searchInputRef: RefObject<HTMLInputElement | null>;
	listContainerRef: RefObject<HTMLDivElement | null>;
	openSearch: () => void;
	closeSearch: () => void;
	setSearchOpen: (nextOpen: boolean) => void;
	setQuery: (nextQuery: string) => void;
	setScope: (nextScope: DashboardSearchScope) => void;
	setActiveIndex: (nextIndex: number) => void;
	resetSearchState: () => void;
}

const DashboardSearchContext =
	createContext<DashboardSearchContextValue | null>(null);

export function DashboardSearchProvider({ children }: { children: ReactNode }) {
	const [isOpen, setIsOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [scope, setScope] = useState<DashboardSearchScope>("ALL");
	const [activeIndex, setActiveIndex] = useState(0);

	const searchInputRef = useRef<HTMLInputElement | null>(null);
	const listContainerRef = useRef<HTMLDivElement | null>(null);

	const resetSearchState = useCallback(() => {
		setQuery("");
		setScope("ALL");
		setActiveIndex(0);
	}, []);

	const openSearch = useCallback(() => {
		setIsOpen(true);
	}, []);

	const closeSearch = useCallback(() => {
		setIsOpen(false);
		resetSearchState();
	}, [resetSearchState]);

	const setSearchOpen = useCallback(
		(nextOpen: boolean) => {
			setIsOpen(nextOpen);
			if (!nextOpen) {
				resetSearchState();
			}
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

	const value = useMemo<DashboardSearchContextValue>(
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
		<DashboardSearchContext.Provider value={value}>
			{children}
		</DashboardSearchContext.Provider>
	);
}

export function useDashboardSearchContext() {
	const context = useContext(DashboardSearchContext);
	if (!context) {
		throw new Error(
			"useDashboardSearchContext must be used within <DashboardSearchProvider />",
		);
	}
	return context;
}
