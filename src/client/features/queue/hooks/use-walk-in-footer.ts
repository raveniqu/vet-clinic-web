import { useWalkInContext } from "#/client/features/queue/contexts/walk-in.context";

export function useWalkInFooter() {
	const {
		isCard2Unlocked,
		queueValues,
		nextQueueNumber,
		predictedPositionText,
		requestCloseSheet,
		submitWalkInQueue,
	} = useWalkInContext();

	const submitButtonLabel =
		queueValues.priorityLevel === "EMERGENCY" && queueValues.callImmediately
			? `ออกคิว ${nextQueueNumber} และเรียกทันที`
			: `ออกบัตรคิว ${nextQueueNumber}`;

	return {
		isCard2Unlocked,
		predictedPositionText,
		submitButtonLabel,
		handleCloseSheet: requestCloseSheet,
		handleSubmitWalkInQueue: submitWalkInQueue,
	};
}
