import { useWalkInContext } from "#/client/features/appointments-old/contexts/walk-in.context";

export function useWalkInFooter() {
	const {
		isCard2Unlocked,
		nextQueueNumber,
		predictedPositionText,
		requestCloseSheet,
		submitWalkInQueue,
	} = useWalkInContext();

	const submitButtonLabel = `ออกบัตรคิว ${nextQueueNumber}`;

	return {
		isCard2Unlocked,
		predictedPositionText,
		submitButtonLabel,
		handleCloseSheet: requestCloseSheet,
		handleSubmitWalkInQueue: submitWalkInQueue,
	};
}
