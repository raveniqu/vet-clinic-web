import { useCallback, useState } from "react";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export type OwnerDetailsTab =
	| "general-info"
	| "pets-owned"
	| "appointments"
	| "billing-records";

export function useOwnerDetailsScreen() {
	const isMobile = useIsMobile();
	const [activeTab, setActiveTab] = useState<OwnerDetailsTab>("general-info");

	const handleTabChange = useCallback((nextValue: string | null) => {
		if (
			nextValue === "general-info" ||
			nextValue === "pets-owned" ||
			nextValue === "appointments" ||
			nextValue === "billing-records"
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
