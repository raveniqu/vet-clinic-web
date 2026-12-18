import { Outlet } from "@tanstack/react-router";
import { AppToaster } from "#/client/shared/components/app-toaster";
import { ThemeProvider } from "#/client/shared/shadcn/components/theme-provider";
import { TooltipProvider } from "#/client/shared/shadcn/components/ui/tooltip";

export function AppEntryPoint() {
	return (
		<ThemeProvider>
			<TooltipProvider>
				<Outlet />
				<AppToaster />
			</TooltipProvider>
		</ThemeProvider>
	);
}
