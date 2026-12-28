import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

const SKELETON_ROWS = [1, 2, 3, 4, 5, 6, 7] as const;

export function ClinicBusinessHoursLoaderScreen() {
	return (
		<div
			className="flex w-full flex-col gap-4"
			role="status"
			aria-busy="true"
			aria-label="กำลังโหลดข้อมูลเวลาทำการคลินิก"
		>
			<div className="flex w-full flex-col gap-3 py-2 sm:flex-row sm:items-center sm:justify-between">
				<Skeleton className="h-7 w-60 md:h-8 md:w-72" />
				<Skeleton className="h-9 w-48 sm:ml-auto" />
			</div>

			<div className="flex flex-col gap-4">
				<Skeleton className="h-5 w-40" />
				<Skeleton className="h-4 w-72 max-w-full" />

				<div className="flex flex-col gap-4">
					{SKELETON_ROWS.map((row) => (
						<div
							key={row}
							className="flex flex-col gap-3 md:grid md:grid-cols-12 md:items-center md:gap-4"
						>
							<Skeleton className="h-5 w-24 md:col-start-1 md:col-end-3" />
							<div className="grid grid-cols-2 gap-2 md:contents">
								<Skeleton className="h-9 w-full md:col-start-3 md:col-end-7" />
								<Skeleton className="h-9 w-full md:col-start-7 md:col-end-11" />
							</div>
							<Skeleton className="h-8 w-8 md:col-start-11 md:col-end-13" />
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
