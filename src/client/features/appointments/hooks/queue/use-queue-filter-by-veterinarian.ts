import { useCallback, useMemo } from "react";
import { useQueueFilterContext } from "#/client/features/appointments/contexts/queue/queue-filter.context";
import { useQueueBoardData } from "./use-queues";

export function useQueueFilterByVeterinarian() {
	const { vets } = useQueueBoardData();
	const { vetFilterId, setVetFilterId } = useQueueFilterContext();

	const vetOptions = useMemo(
		() => [
			{ value: "ALL", label: "สัตวแพทย์ทุกท่าน" },
			...vets.map((vet) => ({
				value: String(vet.employeeId),
				label: vet.shortName,
			})),
		],
		[vets],
	);

	const vetFilterValue = vetFilterId === "ALL" ? "ALL" : String(vetFilterId);

	const handleVetFilterChange = useCallback(
		(nextValue: string) => {
			if (nextValue === "ALL") {
				setVetFilterId("ALL");
				return;
			}
			const parsed = Number(nextValue);
			if (Number.isInteger(parsed) && parsed > 0) {
				setVetFilterId(parsed);
			}
		},
		[setVetFilterId],
	);

	return {
		vetFilterValue,
		vetOptions,
		handleVetFilterChange,
	};
}
