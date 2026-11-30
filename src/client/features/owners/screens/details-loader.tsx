import { Undo2 } from "lucide-react";
import {
	AppDashboardContent,
	AppDashboardHeader,
	AppDashboardRoot,
} from "#/client/shared/components/app-dashboard";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function OwnerDetailsScreenLoader() {
	const isMobile = useIsMobile();
	return (
		<AppDashboardRoot className="mx-auto max-w-7xl pt-0!">
			{!isMobile ? (
				<AppButtonLink
					to="/owners"
					size="xs"
					variant="outline"
					className="w-fit"
				>
					<Undo2 aria-hidden="true" />
					<span>กลับไปหน้ารายชื่อเจ้าของ</span>
				</AppButtonLink>
			) : null}
			<AppDashboardHeader className="mt-2 gap-3">
				<Skeleton className="h-5 w-48" />
				<Skeleton className="h-5 w-32" />
				<div className="flex items-center gap-2">
					<Skeleton className="h-2 w-32" />
					<Skeleton className="h-2 w-24" />
				</div>
			</AppDashboardHeader>
			<AppDashboardContent>
				<div className="col-span-full flex flex-col gap-4">
					<Skeleton className="h-10 w-80" />
					<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
						<Skeleton className="h-32 w-full rounded-2xl" />
						<Skeleton className="h-32 w-full rounded-2xl" />
					</div>
					<Skeleton className="h-64 w-full rounded-2xl" />
				</div>
			</AppDashboardContent>
		</AppDashboardRoot>
	);
}
