import { z } from "zod";

export const PHARMACY_DISPENSING_NUMBER_REGEX = /^DSP-\d{6}-[A-Z]{2}\d{4}$/;

export const pharmacySupplierStatusValues = ["ACTIVE", "INACTIVE"] as const;
export const pharmacySupplierStatusSchema = z.enum(
	pharmacySupplierStatusValues,
);
export type PharmacySupplierStatusDto = z.infer<
	typeof pharmacySupplierStatusSchema
>;

export const pharmacyProductCategoryValues = [
	"MEDICATION",
	"VACCINE",
	"MEDICAL_SUPPLY",
	"CONSUMABLE",
	"RETAIL_OTC",
] as const;
export const pharmacyProductCategorySchema = z.enum(
	pharmacyProductCategoryValues,
);
export type PharmacyProductCategoryDto = z.infer<
	typeof pharmacyProductCategorySchema
>;

export const pharmacyStorageConditionValues = [
	"ROOM_TEMP",
	"REFRIGERATED_2_8C",
	"CONTROLLED_DRUG",
] as const;
export const pharmacyStorageConditionSchema = z.enum(
	pharmacyStorageConditionValues,
);
export type PharmacyStorageConditionDto = z.infer<
	typeof pharmacyStorageConditionSchema
>;

export const pharmacyProductStatusValues = [
	"ACTIVE",
	"INACTIVE",
	"DISCONTINUED",
] as const;
export const pharmacyProductStatusSchema = z.enum(pharmacyProductStatusValues);
export type PharmacyProductStatusDto = z.infer<
	typeof pharmacyProductStatusSchema
>;

export const pharmacyLotStatusValues = [
	"ACTIVE",
	"QUARANTINED",
	"EXPIRED",
	"DEPLETED",
] as const;
export const pharmacyLotStatusSchema = z.enum(pharmacyLotStatusValues);
export type PharmacyLotStatusDto = z.infer<typeof pharmacyLotStatusSchema>;

export const pharmacyDispensingTypeValues = [
	"PRESCRIPTION",
	"IN_CLINIC_USE",
	"OTC_SALE",
] as const;
export const pharmacyDispensingTypeSchema = z.enum(
	pharmacyDispensingTypeValues,
);
export type PharmacyDispensingTypeDto = z.infer<
	typeof pharmacyDispensingTypeSchema
>;

export const pharmacyDispensingStatusValues = [
	"COMPLETED",
	"CANCELLED",
] as const;
export const pharmacyDispensingStatusSchema = z.enum(
	pharmacyDispensingStatusValues,
);
export type PharmacyDispensingStatusDto = z.infer<
	typeof pharmacyDispensingStatusSchema
>;

export const pharmacyStockMovementTypeValues = [
	"RECEIVE",
	"DISPENSE_RX",
	"IN_CLINIC_USE",
	"OTC_SALE",
	"ADJUST_IN",
	"ADJUST_OUT",
	"WRITE_OFF",
] as const;
export const pharmacyStockMovementTypeSchema = z.enum(
	pharmacyStockMovementTypeValues,
);
export type PharmacyStockMovementTypeDto = z.infer<
	typeof pharmacyStockMovementTypeSchema
>;
