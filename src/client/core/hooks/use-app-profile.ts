import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { useSignOutMutation } from "#/client/caches/auth/mutates/sign-out.mutate";
import { getCurrentStaffQuery } from "#/client/caches/auth/queries/get-current-staff.query";

export function useAppProfile() {
	const navigate = useNavigate();
	const { data: currentStaff, isPending: isStaffPending } = useQuery(
		getCurrentStaffQuery(),
	);
	const { mutateAsync: executeSignOut, isPending: isSigningOut } =
		useSignOutMutation();

	const [isSignOutDialogOpen, setIsSignOutDialogOpen] = useState(false);

	const openSignOutDialog = useCallback(() => {
		setIsSignOutDialogOpen(true);
	}, []);

	const confirmSignOut = useCallback(async () => {
		try {
			await executeSignOut();
			setIsSignOutDialogOpen(false);
			await navigate({ to: "/sign-in", replace: true });
		} catch {
			// Error toast is handled centrally by MutationCache in global.ts.
		}
	}, [executeSignOut, navigate]);

	return {
		currentStaff: currentStaff ?? null,
		isStaffPending,
		isSignOutDialogOpen,
		setSignOutDialogOpen: setIsSignOutDialogOpen,
		openSignOutDialog,
		confirmSignOut,
		isSigningOut,
	};
}
