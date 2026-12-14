import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { useEmergencyRegistrationContext } from "../contexts/emergency-registration.context";

export function useEmergencyDuplicateOwnerAlert() {
	const {
		isQueueMode,
		conflictMessage,
		duplicateOwnerCandidate,
		closeModal,
		handleJumpToWalkInSearch,
	} = useEmergencyRegistrationContext();

	const formattedCandidatePhone = duplicateOwnerCandidate
		? formatPhoneNumber(duplicateOwnerCandidate.phoneNumber)
		: "";

	return {
		shouldRender: Boolean(duplicateOwnerCandidate || conflictMessage),
		isQueueMode,
		conflictMessage,
		duplicateOwnerCandidate,
		formattedCandidatePhone,
		closeModal,
		handleJumpToWalkInSearch,
	};
}
