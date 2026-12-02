import { useCallback, useEffect, useState } from "react";
import { useTheme } from "#/client/shared/shadcn/components/theme-provider";

export function useSignInThemeToggle() {
	const { theme, setTheme } = useTheme();
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	const isDark =
		mounted &&
		(theme === "system"
			? document.documentElement.classList.contains("dark")
			: theme === "dark");

	const toggleTheme = useCallback(() => {
		setTheme(isDark ? "light" : "dark");
	}, [isDark, setTheme]);

	const label = isDark ? "โหมดสว่าง" : "โหมดมืด";
	const ariaLabel = isDark ? "สลับเป็นโหมดสีสว่าง" : "สลับเป็นโหมดสีมืด";

	return {
		mounted,
		isDark,
		label,
		ariaLabel,
		toggleTheme,
	};
}
