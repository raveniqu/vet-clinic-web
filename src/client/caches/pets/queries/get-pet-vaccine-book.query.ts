import { queryOptions } from "@tanstack/react-query";
import { petsKeys } from "../keys";
import {
	getPetVaccineBookSnapshot,
	getPetVaccineBookSnapshotSync,
} from "../mocks/pet-vaccine-book.mock-store";

export function getPetVaccineBookQuery(petId: number) {
	return queryOptions({
		queryKey: petsKeys.vaccineBook(petId),
		queryFn: () => getPetVaccineBookSnapshot(petId),
		initialData: () => getPetVaccineBookSnapshotSync(petId),
	});
}
