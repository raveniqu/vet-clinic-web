import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

export function ClinicProfileLoaderScreen() {
	return (
		<div
			className="flex h-full flex-col gap-6"
			role="status"
			aria-busy="true"
			aria-label="กำลังโหลดข้อมูลโปรไฟล์คลินิก"
		>
			<div className="flex w-full flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between">
				<Skeleton className="h-7 w-52 md:h-8 md:w-64" />
				<Skeleton className="h-4 w-40" />
			</div>

			<div className="flex flex-col gap-4">
				<Skeleton className="h-5 w-36" />
				<div className="flex flex-col gap-4">
					<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
						<Skeleton className="h-5 w-32 sm:w-44" />
						<Skeleton className="h-9 w-full sm:max-w-md" />
					</div>
					<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
						<Skeleton className="h-5 w-32 sm:w-44" />
						<Skeleton className="h-9 w-full sm:max-w-md" />
					</div>
				</div>
			</div>

			<div className="flex flex-col gap-4">
				<Skeleton className="h-5 w-48" />
				<div className="flex flex-col gap-4">
					<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
						<Skeleton className="h-5 w-36 sm:w-44" />
						<Skeleton className="h-9 w-full sm:max-w-md" />
					</div>
					<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
						<Skeleton className="h-5 w-32 sm:w-44" />
						<Skeleton className="h-9 w-full sm:w-72" />
					</div>
				</div>
			</div>

			<div className="flex flex-col gap-4">
				<Skeleton className="h-5 w-36" />
				<div className="flex flex-col gap-4">
					<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
						<Skeleton className="h-5 w-28 sm:w-44" />
						<Skeleton className="h-9 w-full sm:max-w-md" />
					</div>
					<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
						<Skeleton className="h-5 w-28 sm:w-44" />
						<Skeleton className="h-9 w-full sm:max-w-md" />
					</div>
				</div>
			</div>

			<div className="mt-auto flex w-full items-center justify-end gap-2">
				<Skeleton className="h-9 w-28" />
			</div>
		</div>
	);
}
