import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type {
	RecallFollowUpItemDto,
	RecallVaccinePlanItemDto,
} from "#/shared/schemas/appointments-old.schema";

export type RecallItemUnion =
	| { kind: "FOLLOW_UP"; item: RecallFollowUpItemDto }
	| { kind: "VACCINE_PLAN"; item: RecallVaccinePlanItemDto };

const RecallItemContext = createContext<RecallItemUnion | null>(null);

export function RecallItemProvider({
	value,
	children,
}: {
	value: RecallItemUnion;
	children: ReactNode;
}) {
	return (
		<RecallItemContext.Provider value={value}>
			{children}
		</RecallItemContext.Provider>
	);
}

export function useRecallItemContext(): RecallItemUnion {
	const context = useContext(RecallItemContext);
	if (!context) {
		throw new Error(
			"useRecallItemContext must be used inside <RecallItemProvider>",
		);
	}
	return context;
}
