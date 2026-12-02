import { Moon, Sun } from "lucide-react";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useSignInThemeToggle } from "../hooks/use-sign-in-theme-toggle";

export function SignInThemeToggle() {
	const { isDark, label, ariaLabel, toggleTheme } = useSignInThemeToggle();

	return (
		<Button
			type="button"
			variant="ghost"
			size="sm"
			aria-label={ariaLabel}
			onClick={toggleTheme}
			className="min-h-11 border-0 shadow-sm/10 inset-shadow-xs/10 sm:min-h-9 dark:ring dark:ring-border"
		>
			{isDark ? (
				<Sun data-icon="inline-start" aria-hidden="true" />
			) : (
				<Moon data-icon="inline-start" aria-hidden="true" />
			)}
			<span>{label}</span>
		</Button>
	);
}
