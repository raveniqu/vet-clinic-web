import { Undo2 } from "lucide-react";
import {
	AppDashboardContent,
	AppDashboardHeader,
	AppDashboardRoot,
} from "#/client/shared/components/app-dashboard";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function EncounterDetailsScreenLoader() {
	const isMobile = useIsMobile();

	return (
		<AppDashboardRoot className="mx-auto max-w-7xl pt-0!">
			{!isMobile ? (
				<AppButtonLink
					to="/encounters"
					size="xs"
					variant="ghost"
					className="w-fit"
				>
					<Undo2 aria-hidden="true" />
					<span>กลับไปหน้าห้องตรวจ OPD</span>
				</AppButtonLink>
			) : null}

			<AppDashboardHeader className="mt-2 gap-2">
				<div className="flex flex-wrap items-center gap-2">
					<Skeleton className="h-7 w-44" />
					<Skeleton className="h-5 w-24 rounded-full" />
					<Skeleton className="h-5 w-24 rounded-full" />
				</div>
				<Skeleton className="h-4 w-80 max-w-full" />
			</AppDashboardHeader>

			<AppDashboardContent>
				<div className="col-span-full flex flex-col gap-4">
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
						<Skeleton className="h-28 w-full rounded-xl" />
						<Skeleton className="h-28 w-full rounded-xl" />
					</div>
					<Skeleton className="h-16 w-full rounded-xl" />
					<Skeleton className="h-10 w-full rounded-lg" />
					<Skeleton className="h-72 w-full rounded-2xl" />
				</div>
			</AppDashboardContent>
		</AppDashboardRoot>
	);
}
