import type { ErrorComponentProps } from "@tanstack/react-router";
import {
	AppShellContent,
	AppShellRoot,
} from "#/client/shared/components/app-shell";
import { ThemeProvider } from "#/client/shared/shadcn/components/theme-provider";
import { AppErrorScreen } from "./app-error.screen";

export function AppRootErrorScreen({ error, reset }: ErrorComponentProps) {
	return (
		<ThemeProvider>
			<AppShellRoot>
				<AppShellContent>
					<AppErrorScreen error={error} reset={reset} />
				</AppShellContent>
			</AppShellRoot>
		</ThemeProvider>
	);
}
