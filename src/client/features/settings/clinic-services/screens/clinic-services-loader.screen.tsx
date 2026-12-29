import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

const SKELETON_ROWS = [1, 2, 3, 4, 5, 6] as const;

export function ClinicServicesLoaderScreen() {
	return (
		<div
			className="flex min-h-0 w-full flex-1 flex-col gap-4 p-1"
			role="status"
			aria-busy="true"
			aria-label="กำลังโหลดข้อมูลบริการและราคามาตรฐาน"
		>
			<div className="flex w-full flex-col gap-3 py-2 sm:flex-row sm:items-center sm:justify-between">
				<Skeleton className="h-7 w-60 md:h-8 md:w-72" />
				<Skeleton className="h-9 w-36 sm:ml-auto" />
			</div>

			<div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
				<Skeleton className="h-9 flex-1" />
				<Skeleton className="h-9 w-40" />
			</div>

			<div className="flex flex-col gap-2">
				{SKELETON_ROWS.map((row) => (
					<Skeleton key={row} className="h-16 w-full rounded-lg" />
				))}
			</div>
		</div>
	);
}
