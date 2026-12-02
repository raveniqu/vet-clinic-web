import type { ReactNode } from "react";
import { createContext, useContext, useMemo, useState } from "react";

type AppSidebarAccordionContextValue = {
	openGroupId: string | null;
	setOpenGroupId: React.Dispatch<React.SetStateAction<string | null>>;
};

const AppSidebarAccordionContext =
	createContext<AppSidebarAccordionContextValue | null>(null);

export function AppSidebarAccordionProvider({
	children,
}: {
	children: ReactNode;
}) {
	const [openGroupId, setOpenGroupId] = useState<string | null>(null);

	const value = useMemo(
		() => ({
			openGroupId,
			setOpenGroupId,
		}),
		[openGroupId],
	);

	return (
		<AppSidebarAccordionContext.Provider value={value}>
			{children}
		</AppSidebarAccordionContext.Provider>
	);
}

export function useAppSidebarAccordionContext() {
	const context = useContext(AppSidebarAccordionContext);
	if (!context) {
		throw new Error(
			"useAppSidebarAccordionContext must be used within AppSidebarAccordionProvider",
		);
	}
	return context;
}
