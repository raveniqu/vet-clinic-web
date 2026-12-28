export const APPOINTMENT_DOMAIN_CAPABILITIES = {
	enableD00InlineServiceCreate: false,
	enableD03Recall: false,
	enableD03OpdNavigation: false,
	enableD03ClinicalSafetyPromotion: false,
} as const;

export const APPOINTMENT_DOMAIN_CAPABILITY_TOOLTIPS = {
	d00InlineServiceCreate:
		"รอเชื่อมระบบคลินิก (Domain 00) เพื่อเพิ่มหมวดหรือรายการบริการถาวร",
	d03Recall: "รอเปิดใช้งานระบบการรักษา (Domain 03 — OPD & Follow-ups)",
	d03OpdNavigation: "รอเปิดใช้งานระบบบันทึกการรักษา (Domain 03 — OPD Encounters)",
	d03ClinicalSafetyPromotion:
		"ประวัติแพ้ยาและโรคประจำตัวถาวรจะบันทึกจากห้องตรวจ OPD (Domain 03) อัตโนมัติ",
} as const;
