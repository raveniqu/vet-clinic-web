import type {
	ServiceCatalogStatusDto,
	ServicePriceStatusDto,
} from "#/shared/schemas/core/core-enums.schema";

export type ClinicServiceStatusFilter = "ALL" | "ACTIVE" | "INACTIVE_OR_DRAFT";

export type ClinicServiceDetailTab = "details" | "pricing";

export type ClinicServicesSheetView =
	| {
			readonly kind: "category-services";
			readonly categoryId: number;
	  }
	| {
			readonly kind: "service-detail";
			readonly serviceCatalogId: number;
	  };

export type ClinicServicesCategoryDialogState =
	| {
			readonly mode: "create";
			readonly source: "detail-sheet" | "create-wizard";
			readonly defaultParentCategoryId: number | null;
	  }
	| {
			readonly mode: "edit";
			readonly categoryId: number;
	  };

export const DURATION_PRESET_MINUTES = [15, 30, 45, 60, 90, 120] as const;

export const CLINIC_SERVICE_CATEGORY_FORM_ID = "clinic-service-category-form";
export const CLINIC_SERVICE_EDIT_FORM_ID = "clinic-service-edit-form";
export const CLINIC_SERVICE_PRICE_FORM_ID = "clinic-service-price-form";
export const CLINIC_SERVICE_PRICE_EDIT_FORM_ID =
	"clinic-service-price-edit-form";

export const CLINIC_SERVICES_EXPANDED_CATEGORIES_STORAGE_KEY =
	"vet-care.clinic-services.expanded-categories.v1";

export const SERVICE_STATUS_FILTER_OPTIONS: readonly {
	readonly value: ClinicServiceStatusFilter;
	readonly label: string;
}[] = [
	{ value: "ALL", label: "ทุกสถานะ" },
	{ value: "ACTIVE", label: "เปิดใช้งาน" },
	{ value: "INACTIVE_OR_DRAFT", label: "ฉบับร่าง / ปิดใช้งาน" },
];

export const SERVICE_CATALOG_STATUS_OPTIONS: readonly {
	readonly value: ServiceCatalogStatusDto;
	readonly label: string;
	readonly description: string;
}[] = [
	{
		value: "ACTIVE",
		label: "เปิดใช้งาน",
		description: "แสดงให้พนักงานเลือกใช้งานในระบบนัดหมายและการคิดเงิน",
	},
	{
		value: "DRAFT",
		label: "ฉบับร่าง",
		description: "อยู่ระหว่างเตรียมข้อมูล ยังไม่แสดงในหน้านัดหมาย",
	},
	{
		value: "SUSPENDED",
		label: "ระงับชั่วคราว",
		description: "ซ่อนจากการเลือกใหม่ชั่วคราว แต่คงประวัติการรักษาเดิมไว้",
	},
	{
		value: "DISCONTINUED",
		label: "ยกเลิกให้บริการ",
		description: "ยุติการให้บริการถาวร (ไม่สามารถลบแถวที่เคยใช้งานแล้ว)",
	},
];

export const SERVICE_CATALOG_STATUS_LABELS: Readonly<
	Record<ServiceCatalogStatusDto, string>
> = {
	DRAFT: "ฉบับร่าง",
	ACTIVE: "เปิดใช้งาน",
	SUSPENDED: "ระงับชั่วคราว",
	DISCONTINUED: "ยกเลิกให้บริการ",
};

export type ServiceCatalogBadgeTone =
	| "success"
	| "info"
	| "warning"
	| "negative";

export const SERVICE_CATALOG_STATUS_BADGE_TONE: Readonly<
	Record<ServiceCatalogStatusDto, ServiceCatalogBadgeTone>
> = {
	ACTIVE: "success",
	DRAFT: "info",
	SUSPENDED: "warning",
	DISCONTINUED: "negative",
};

export const SERVICE_PRICE_STATUS_LABELS: Readonly<
	Record<ServicePriceStatusDto, string>
> = {
	DRAFT: "ฉบับร่าง",
	ACTIVE: "ใช้งานอยู่",
	ENDED: "สิ้นสุดแล้ว",
	CANCELLED: "ยกเลิกแล้ว",
};

export type ServicePriceBadgeTone = "success" | "info" | "ghost" | "negative";

export const SERVICE_PRICE_STATUS_BADGE_TONE: Readonly<
	Record<ServicePriceStatusDto, ServicePriceBadgeTone>
> = {
	ACTIVE: "success",
	DRAFT: "info",
	ENDED: "ghost",
	CANCELLED: "negative",
};
