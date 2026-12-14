import { z } from "zod";

export const EMERGENCY_PHONE_NUMBER_MAX_LENGTH = 30;
export const EMERGENCY_PHONE_NUMBER_PATTERN = /^[0-9]{9,10}$/;

export const emergencyPhoneNumberSchema = z
	.string()
	.trim()
	.min(1, "กรุณากรอกเบอร์โทรศัพท์")
	.max(
		EMERGENCY_PHONE_NUMBER_MAX_LENGTH,
		`เบอร์โทรศัพท์ต้องไม่เกิน ${EMERGENCY_PHONE_NUMBER_MAX_LENGTH} ตัวอักษร`,
	)
	.regex(EMERGENCY_PHONE_NUMBER_PATTERN, "กรุณากรอกเบอร์โทรศัพท์ 9-10 หลักให้ถูกต้อง");
