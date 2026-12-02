import type { ErrorComponentProps } from "@tanstack/react-router";
import { AppDashboardRoot } from "#/client/shared/components/app-dashboard";
import { AppErrorView } from "../components/app-error-view";
import { AppErrorProvider } from "../contexts/app-error.context";

export function AppErrorScreen({ error, reset }: ErrorComponentProps) {
	return (
		<AppErrorProvider error={error} reset={reset}>
			<AppDashboardRoot className="mx-auto max-w-3xl justify-center">
				<AppErrorView />
			</AppDashboardRoot>
		</AppErrorProvider>
	);
}
