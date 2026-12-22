import { useParams } from "@tanstack/react-router";

export function useEncounterDetailsNotFound() {
	const params = useParams({ strict: false });
	const rawEncounterId =
		typeof params.encounterId === "string" ? params.encounterId : "";
	const encounterIdLabel = rawEncounterId ? `#${rawEncounterId}` : "ไม่ระบุรหัส";

	return {
		rawEncounterId,
		encounterIdLabel,
	};
}
