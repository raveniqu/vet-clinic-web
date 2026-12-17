import { Clock } from "lucide-react";

export function ProfileClinicHeader() {
	return (
		<div className="flex w-full items-center justify-between py-2">
			<h1 className="text-lg font-semibold md:text-2xl">ตั้งค่าโปรไฟล์คลีนิก</h1>
			<p className="hidden items-center gap-1 text-xs text-muted-foreground md:flex">
				<Clock className="size-3" aria-hidden="true" />
				<span>อัปเดตล่าสุด: 12 มกราคม 2570</span>
			</p>
		</div>
	);
}
