import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";

export interface SignInContextValue {
	readonly isForgotPasswordOpen: boolean;
	readonly openForgotPassword: () => void;
	readonly setForgotPasswordOpen: (open: boolean) => void;
}

const SignInContext = createContext<SignInContextValue | null>(null);

export function SignInProvider({ children }: { readonly children: ReactNode }) {
	const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);

	const openForgotPassword = useCallback(() => {
		setIsForgotPasswordOpen(true);
	}, []);

	const value = useMemo<SignInContextValue>(
		() => ({
			isForgotPasswordOpen,
			openForgotPassword,
			setForgotPasswordOpen: setIsForgotPasswordOpen,
		}),
		[isForgotPasswordOpen, openForgotPassword],
	);

	return (
		<SignInContext.Provider value={value}>{children}</SignInContext.Provider>
	);
}

export function useSignInContext(): SignInContextValue {
	const context = useContext(SignInContext);
	if (!context) {
		throw new Error("useSignInContext must be used inside <SignInProvider>");
	}
	return context;
}
