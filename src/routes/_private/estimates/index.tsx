import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/estimates/")({
	staticData: {
		underDevelopment: {
			title: "ใบประเมินราคา",
			description:
				"จัดทำใบประมาณการค่าบริการและยาเบื้องต้นให้เจ้าของสัตว์พิจารณาก่อนรักษาหรือผ่าตัด",
			domainLabel: "Domain 05 · คิดเงินและชำระเงิน",
			highlights: [
				"ดึงรายการบริการจากทะเบียนกลางและยาจากคลังเพื่อประเมินช่วงค่าใช้จ่ายต่ำสุด–สูงสุด",
				"ติดตามสถานะการนำเสนอและการตัดสินใจของเจ้าของสัตว์ (ตกลง / ไม่ตกลง / หมดอายุ)",
				"เชื่อมโยงกับใบยินยอมการรักษาและผ่าตัดเพื่อเป็นหลักฐานก่อนเริ่มทำหัตถการ",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
