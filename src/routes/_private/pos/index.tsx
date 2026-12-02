import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/pos/")({
	staticData: {
		underDevelopment: {
			title: "คิดเงิน / POS",
			description:
				"รวมบิลค่าบริการ ค่ายาที่จ่ายจริง และขายสินค้าหน้าร้าน OTC พร้อมรับชำระเงินเต็มจำนวน",
			domainLabel: "Domain 05 · คิดเงินและชำระเงิน",
			highlights: [
				"ดึงรายการบริการ แล็บ ผ่าตัดจากห้องตรวจและค่ายาที่จัดจ่ายจริงมารวมในบิลเดียว",
				"เพิ่มสินค้าขายหน้าร้าน (OTC) และคำนวณส่วนลดพื้นฐานพร้อมภาษีมูลค่าเพิ่มอัตโนมัติ",
				"รองรับชำระเต็มจำนวนแบบผสมหลายช่องทาง (เงินสด พร้อมเพย์ โอน บัตร) และออกใบเสร็จ",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
