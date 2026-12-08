import { useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { useDeletePetMutation } from "#/client/caches/pets/mutates/delete-pet.mutate";

export interface DeletePetTarget {
	readonly petId: number;
	readonly petName: string;
	readonly petCode?: string;
	readonly redirectToList?: boolean;
}

interface PetDeleteContextValue {
	deletingTarget: DeletePetTarget | null;
	isPending: boolean;
	requestDelete: (target: DeletePetTarget) => void;
	closeDeleteDialog: () => void;
	confirmDelete: () => Promise<void>;
}

const PetDeleteContext = createContext<PetDeleteContextValue | null>(null);

export function PetDeleteProvider({ children }: { children: ReactNode }) {
	const navigate = useNavigate();
	const deleteMutation = useDeletePetMutation();
	const [deletingTarget, setDeletingTarget] = useState<DeletePetTarget | null>(
		null,
	);

	const requestDelete = useCallback((target: DeletePetTarget) => {
		setDeletingTarget(target);
	}, []);

	const closeDeleteDialog = useCallback(() => {
		if (deleteMutation.isPending) return;
		setDeletingTarget(null);
	}, [deleteMutation.isPending]);

	const confirmDelete = useCallback(async () => {
		if (!deletingTarget) return;
		const { petId, redirectToList } = deletingTarget;

		try {
			await deleteMutation.mutateAsync({ petId });
			setDeletingTarget(null);
			if (redirectToList) {
				await navigate({ to: "/pets", replace: true });
			}
		} catch {
			// Error toast is centrally handled by MutationCache in client/caches/global.ts
		}
	}, [deleteMutation, deletingTarget, navigate]);

	const value = useMemo<PetDeleteContextValue>(
		() => ({
			deletingTarget,
			isPending: deleteMutation.isPending,
			requestDelete,
			closeDeleteDialog,
			confirmDelete,
		}),
		[
			deletingTarget,
			deleteMutation.isPending,
			requestDelete,
			closeDeleteDialog,
			confirmDelete,
		],
	);

	return (
		<PetDeleteContext.Provider value={value}>
			{children}
		</PetDeleteContext.Provider>
	);
}

export function usePetDeleteContext(): PetDeleteContextValue {
	const context = useContext(PetDeleteContext);
	if (!context) {
		throw new Error(
			"usePetDeleteContext must be used inside <PetDeleteProvider>",
		);
	}
	return context;
}
