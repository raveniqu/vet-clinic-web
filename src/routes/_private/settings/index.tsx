import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/settings/")({
	staticData: {
		underDevelopment: {
			title: "ตั้งค่าคลินิก",
			description:
				"ศูนย์รวมการตั้งค่าข้อมูลคลินิก เวลาทำการ วันหยุด ทะเบียนบริการ มาตรฐาน Master Data และ Audit Log",
			domainLabel: "Domain 00, 01, 03 · ตั้งค่าและข้อมูลหลัก",
			highlights: [
				"ตั้งค่าข้อมูลคลินิก เลขใบอนุญาตสถานพยาบาลสัตว์ สถานะจดทะเบียน VAT และหัวเอกสาร",
				"กำหนดเวลาเปิด–ปิดทำการปกติ วันหยุดนักขัตฤกษ์ วันปิดทำการพิเศษ และทะเบียนบริการ/ราคา",
				"บริหารทะเบียนรายการตรวจแล็บ ชนิดและสายพันธุ์สัตว์ และตรวจสอบประวัติระบบ (Audit Log)",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
