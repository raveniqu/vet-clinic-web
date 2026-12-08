import { Plus } from "lucide-react";
import {
	AppDashboardActions,
	AppDashboardContent,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardRoot,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function PetsScreenLoader() {
	const isMobile = useIsMobile();

	return (
		<AppDashboardRoot className="mx-auto max-w-7xl">
			<AppDashboardHeader>
				<AppDashboardTitle>ทะเบียนสัตว์เลี้ยง</AppDashboardTitle>
				<AppDashboardDescription>
					รายการสัตว์เลี้ยงทั้งหมดในระบบ ดูประวัติการรักษา และจัดการข้อมูลสัตว์เลี้ยง
				</AppDashboardDescription>
				<AppDashboardActions>
					<Button
						type="button"
						disabled
						size={isMobile ? "icon-sm" : "default"}
					>
						<Plus className="size-4" aria-hidden="true" />
						<span className="sr-only md:not-sr-only">ลงทะเบียนสัตว์ใหม่</span>
					</Button>
				</AppDashboardActions>
			</AppDashboardHeader>
			<AppDashboardContent>
				<div className="col-span-full grid grid-cols-2 gap-4 lg:grid-cols-4">
					<Skeleton className="h-24 w-full rounded-2xl" />
					<Skeleton className="h-24 w-full rounded-2xl" />
					<Skeleton className="h-24 w-full rounded-2xl" />
					<Skeleton className="h-24 w-full rounded-2xl" />
				</div>
				<div className="col-span-full flex flex-col gap-6">
					<Skeleton className="h-40 w-full rounded-2xl" />
					<Skeleton className="h-96 w-full rounded-2xl" />
				</div>
			</AppDashboardContent>
		</AppDashboardRoot>
	);
}
