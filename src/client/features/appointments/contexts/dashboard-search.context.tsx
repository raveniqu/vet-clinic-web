import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";

interface DashboardSearchContextValue {
	isOpen: boolean;
	openSearch: () => void;
	closeSearch: () => void;
	setSearchOpen: (nextOpen: boolean) => void;
}

const DashboardSearchContext =
	createContext<DashboardSearchContextValue | null>(null);

export function DashboardSearchProvider({ children }: { children: ReactNode }) {
	const [isOpen, setIsOpen] = useState(false);

	const openSearch = useCallback(() => {
		setIsOpen(true);
	}, []);

	const closeSearch = useCallback(() => {
		setIsOpen(false);
	}, []);

	const setSearchOpen = useCallback((nextOpen: boolean) => {
		setIsOpen(nextOpen);
	}, []);

	useEffect(() => {
		const handleGlobalKeyDown = (event: KeyboardEvent) => {
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				setIsOpen((prev) => !prev);
			}
		};

		window.addEventListener("keydown", handleGlobalKeyDown);
		return () => {
			window.removeEventListener("keydown", handleGlobalKeyDown);
		};
	}, []);

	const value = useMemo<DashboardSearchContextValue>(
		() => ({
			isOpen,
			openSearch,
			closeSearch,
			setSearchOpen,
		}),
		[closeSearch, isOpen, openSearch, setSearchOpen],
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
