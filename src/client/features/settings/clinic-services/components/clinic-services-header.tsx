import { ClinicServicesHeaderActions } from "./clinic-services-header-actions";

export function ClinicServicesHeader() {
	return (
		<div className="flex w-full items-center justify-between py-2">
			<h1 className="text-lg font-semibold md:text-2xl">ตั้งค่าภายในบริการคลีนิก</h1>
			<ClinicServicesHeaderActions />
		</div>
	);
}
