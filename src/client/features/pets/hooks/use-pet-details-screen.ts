import { useCallback, useState } from "react";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export type PetDetailsTab =
	| "weight-history"
	| "vaccine-book"
	| "allergies"
	| "general-info";

export function usePetDetailsScreen() {
	const isMobile = useIsMobile();
	const [activeTab, setActiveTab] = useState<PetDetailsTab>("weight-history");

	const handleTabChange = useCallback((nextValue: string | null) => {
		if (
			nextValue === "weight-history" ||
			nextValue === "vaccine-book" ||
			nextValue === "allergies" ||
			nextValue === "general-info"
		) {
			setActiveTab(nextValue);
		}
	}, []);

	return {
		isMobile,
		activeTab,
		handleTabChange,
	};
}
