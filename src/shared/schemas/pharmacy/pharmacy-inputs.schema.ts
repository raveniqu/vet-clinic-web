import { z } from "zod";
import {
	pharmacyDispensingTypeSchema,
	pharmacyProductCategorySchema,
	pharmacyProductStatusSchema,
	pharmacyStockMovementTypeSchema,
} from "./pharmacy-enums.schema";

export const listPharmacyProductsFilterSchema = z.object({
	categories: z.array(pharmacyProductCategorySchema).optional(),
	status: pharmacyProductStatusSchema.optional(),
	search: z.string().trim().optional(),
	includeOutOfStock: z.boolean().optional(),
});
export type ListPharmacyProductsFilterInput = z.infer<
	typeof listPharmacyProductsFilterSchema
>;

export const listPharmacyProductLotsFilterSchema = z.object({
	productId: z.int().positive().optional(),
	asOfDate: z.iso.date().optional(),
	includeUnavailable: z.boolean().optional(),
});
export type ListPharmacyProductLotsFilterInput = z.infer<
	typeof listPharmacyProductLotsFilterSchema
>;

export const listPharmacyDispensingsFilterSchema = z.object({
	encounterId: z.int().positive().optional(),
	petId: z.int().positive().optional(),
	dispensingType: pharmacyDispensingTypeSchema.optional(),
});
export type ListPharmacyDispensingsFilterInput = z.infer<
	typeof listPharmacyDispensingsFilterSchema
>;

export const listPharmacyStockMovementsFilterSchema = z.object({
	productId: z.int().positive().optional(),
	lotId: z.int().positive().optional(),
	movementType: pharmacyStockMovementTypeSchema.optional(),
	referenceTable: z.string().trim().min(1).optional(),
	referenceId: z.int().positive().optional(),
});
export type ListPharmacyStockMovementsFilterInput = z.infer<
	typeof listPharmacyStockMovementsFilterSchema
>;

export const dispenseInClinicVaccineInputSchema = z.object({
	productId: z.int().positive({ message: "กรุณาเลือกสินค้าจากคลังยา" }),
	lotId: z.int().positive({ message: "กรุณาเลือกล็อตยาที่ต้องการตัดสต็อก" }),
	qtyDispensed: z.number().positive({ message: "กรุณาระบุจำนวนที่เบิกใช้มากกว่า 0" }),
	encounterId: z.int().positive(),
	petId: z.int().positive(),
	vaccinationRecordId: z.int().positive(),
	administeredDate: z.iso.date(),
	dispensedByName: z.string().trim().min(1),
	preventiveItemName: z.string().trim().min(1),
});
export type DispenseInClinicVaccineInput = z.infer<
	typeof dispenseInClinicVaccineInputSchema
>;
