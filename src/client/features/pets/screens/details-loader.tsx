import { Undo2 } from "lucide-react";
import {
	AppDashboardContent,
	AppDashboardHeader,
	AppDashboardRoot,
} from "#/client/shared/components/app-dashboard";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function PetDetailsScreenLoader() {
	const isMobile = useIsMobile();

	return (
		<AppDashboardRoot className="mx-auto max-w-7xl pt-0!">
			{!isMobile ? (
				<AppButtonLink to="/pets" size="sm" variant="outline" className="w-fit">
					<Undo2 aria-hidden="true" />
					<span>กลับไปหน้าทะเบียนสัตว์เลี้ยง</span>
				</AppButtonLink>
			) : null}
			<AppDashboardHeader className="mt-2 gap-2">
				<Skeleton className="h-6 w-52" />
				<Skeleton className="h-4 w-40" />
				<div className="flex items-center gap-2">
					<Skeleton className="h-5 w-24 rounded-full" />
					<Skeleton className="h-5 w-28 rounded-full" />
				</div>
			</AppDashboardHeader>
			<AppDashboardContent>
				<div className="col-span-full flex flex-col gap-4">
					<Skeleton className="h-10 w-80 rounded-xl" />
					<div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
						<Skeleton className="h-80 w-full rounded-2xl lg:col-span-7" />
						<Skeleton className="h-80 w-full rounded-2xl lg:col-span-5" />
					</div>
				</div>
			</AppDashboardContent>
		</AppDashboardRoot>
	);
}
