import { useParams } from "@tanstack/react-router";

export function usePetDetailsNotFound() {
	const params = useParams({ strict: false });
	const rawPetId = typeof params.petId === "string" ? params.petId : "";
	const petIdLabel = rawPetId ? `#${rawPetId}` : "ไม่ระบุรหัส";

	return {
		rawPetId,
		petIdLabel,
	};
}
