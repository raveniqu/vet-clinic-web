import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { PetListItem } from "#/shared/schemas/pets/pet-responses.schema";

const PetRowContext = createContext<PetListItem | null>(null);

export function PetRowProvider({
	pet,
	children,
}: {
	pet: PetListItem;
	children: ReactNode;
}) {
	return (
		<PetRowContext.Provider value={pet}>{children}</PetRowContext.Provider>
	);
}

export function usePetRow(): PetListItem {
	const context = useContext(PetRowContext);
	if (!context) {
		throw new Error("usePetRow must be used inside <PetRowProvider>");
	}
	return context;
}
