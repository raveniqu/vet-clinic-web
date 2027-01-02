import { ClinicServicesCreateSheet } from "../sheets/clinic-services-create-sheet";

export function ClinicServicesHeader() {
	return (
		<div className="flex w-full shrink-0 items-center justify-between gap-4 py-2">
			<div className="flex flex-col gap-1">
				<h1 className="text-lg leading-tight font-semibold md:text-2xl">
					ตั้งค่าบริการและราคาคลินิก
				</h1>
				<p className="text-sm leading-relaxed text-muted-foreground">
					จัดการหมวดหมู่ รายการบริการ ระยะเวลา และประวัติราคามาตรฐานของคลินิก
				</p>
			</div>
			<ClinicServicesCreateSheet />
		</div>
	);
}
