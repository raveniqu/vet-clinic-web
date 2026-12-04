import { SignInBrandPanel } from "../components/sign-in-brand-panel";
import { SignInForgotPasswordDialog } from "../components/sign-in-forgot-password-dialog";
import { SignInFormCard } from "../components/sign-in-form-card";
import { SignInMobileBrand } from "../components/sign-in-mobile-brand";
import { SignInThemeToggle } from "../components/sign-in-theme-toggle";
import { SignInProvider } from "../contexts/sign-in.context";

export function SignInScreen() {
	return (
		<SignInProvider>
			<div className="grid min-h-svh w-full grid-cols-1 lg:grid-cols-2">
				<SignInBrandPanel />

				<div className="flex min-w-0 flex-col justify-between p-4 sm:p-6 lg:p-10">
					<header className="flex w-full items-center justify-between gap-4">
						<SignInMobileBrand />
						<div className="ml-auto">
							<SignInThemeToggle />
						</div>
					</header>

					<main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6 sm:py-10">
						<SignInFormCard />
					</main>

					<footer className="mx-auto flex w-full max-w-md items-center justify-between gap-2 text-sm text-muted-foreground">
						<span>Vet Care ERP</span>
						<span>ระบบคลินิกสัตวแพทย์</span>
					</footer>
				</div>
			</div>

			<SignInForgotPasswordDialog />
		</SignInProvider>
	);
}
