import { z } from "zod";
import {
	PHARMACY_DISPENSING_NUMBER_REGEX,
	pharmacyDispensingStatusSchema,
	pharmacyDispensingTypeSchema,
	pharmacyLotStatusSchema,
	pharmacyProductCategorySchema,
	pharmacyProductStatusSchema,
	pharmacyStockMovementTypeSchema,
	pharmacyStorageConditionSchema,
	pharmacySupplierStatusSchema,
} from "./pharmacy-enums.schema";

export const pharmacySupplierSchema = z.object({
	supplierId: z.int().positive(),
	supplierCode: z.string().min(1),
	supplierName: z.string().min(1),
	contactName: z.string().nullable(),
	phone: z.string().nullable(),
	email: z.string().nullable(),
	taxId: z.string().nullable(),
	paymentTerms: z.string().nullable(),
	status: pharmacySupplierStatusSchema,
});
export type PharmacySupplierDto = z.infer<typeof pharmacySupplierSchema>;

export const pharmacyProductSchema = z.object({
	productId: z.int().positive(),
	productCode: z.string().min(1),
	barcode: z.string().nullable(),
	productName: z.string().min(1),
	genericName: z.string().nullable(),
	productCategory: pharmacyProductCategorySchema,
	manufacturerName: z.string().nullable(),
	defaultSupplierId: z.int().positive().nullable(),
	baseUnit: z.string().min(1),
	purchaseUnit: z.string().nullable(),
	purchaseToBaseFactor: z.int().positive(),
	sellingPrice: z.number().nonnegative(),
	isTaxable: z.boolean(),
	isOtcSellable: z.boolean(),
	requiresPrescription: z.boolean(),
	trackLotExpiry: z.boolean(),
	reorderPoint: z.number().nonnegative(),
	storageCondition: pharmacyStorageConditionSchema,
	status: pharmacyProductStatusSchema,
});
export type PharmacyProductDto = z.infer<typeof pharmacyProductSchema>;

export const pharmacyProductWithStockSchema = pharmacyProductSchema.extend({
	totalQtyOnHand: z.number().nonnegative(),
	usableQtyOnHand: z.number().nonnegative(),
	usableLotCount: z.int().nonnegative(),
	nearestExpiryDate: z.iso.date().nullable(),
	isLowStock: z.boolean(),
});
export type PharmacyProductWithStockDto = z.infer<
	typeof pharmacyProductWithStockSchema
>;

export const pharmacyProductLotSchema = z.object({
	lotId: z.int().positive(),
	productId: z.int().positive(),
	lotNumber: z.string().min(1),
	expiryDate: z.iso.date().nullable(),
	unitCostBase: z.number().nonnegative(),
	qtyOnHand: z.number().nonnegative(),
	lotStatus: pharmacyLotStatusSchema,
	receivedAt: z.iso.datetime({ offset: true }),
});
export type PharmacyProductLotDto = z.infer<typeof pharmacyProductLotSchema>;

export const pharmacyProductLotOptionSchema = pharmacyProductLotSchema.extend({
	productName: z.string().min(1),
	baseUnit: z.string().min(1),
	isUsable: z.boolean(),
	isFefoRecommended: z.boolean(),
	unavailableReason: z.string().nullable(),
});
export type PharmacyProductLotOptionDto = z.infer<
	typeof pharmacyProductLotOptionSchema
>;

export const pharmacyDispensingItemSchema = z.object({
	dispensingItemId: z.int().positive(),
	dispensingId: z.int().positive(),
	productId: z.int().positive(),
	productNameSnapshot: z.string().min(1),
	lotId: z.int().positive().nullable(),
	lotNumberSnapshot: z.string().nullable(),
	expiryDateSnapshot: z.iso.date().nullable(),
	manufacturerSnapshot: z.string().nullable(),
	prescriptionItemId: z.int().positive().nullable(),
	qtyDispensed: z.number().positive(),
	unitNameSnapshot: z.string().min(1),
	unitPriceSnapshot: z.number().nonnegative(),
	lineTotal: z.number().nonnegative(),
	isBillable: z.boolean(),
	labelInstructions: z.string().nullable(),
});
export type PharmacyDispensingItemDto = z.infer<
	typeof pharmacyDispensingItemSchema
>;

export const pharmacyDispensingSchema = z.object({
	dispensingId: z.int().positive(),
	dispensingNumber: z.string().regex(PHARMACY_DISPENSING_NUMBER_REGEX),
	dispensingType: pharmacyDispensingTypeSchema,
	dispensingStatus: pharmacyDispensingStatusSchema,
	prescriptionId: z.int().positive().nullable(),
	encounterId: z.int().positive().nullable(),
	petId: z.int().positive().nullable(),
	dispensedByName: z.string().min(1),
	dispensedAt: z.iso.datetime({ offset: true }),
	notes: z.string().nullable(),
	items: z.array(pharmacyDispensingItemSchema),
});
export type PharmacyDispensingDto = z.infer<typeof pharmacyDispensingSchema>;

export const pharmacyStockMovementSchema = z.object({
	movementId: z.int().positive(),
	productId: z.int().positive(),
	productNameSnapshot: z.string().min(1),
	lotId: z.int().positive().nullable(),
	lotNumberSnapshot: z.string().nullable(),
	movementType: pharmacyStockMovementTypeSchema,
	qtyDelta: z.number(),
	balanceAfter: z.number().nonnegative(),
	referenceTable: z.string().nullable(),
	referenceId: z.int().positive().nullable(),
	actorName: z.string().min(1),
	createdAt: z.iso.datetime({ offset: true }),
	notes: z.string().nullable(),
});
export type PharmacyStockMovementDto = z.infer<
	typeof pharmacyStockMovementSchema
>;

export const dispenseInClinicVaccineResultSchema = z.object({
	dispensing: pharmacyDispensingSchema,
	dispensingItem: pharmacyDispensingItemSchema,
	updatedLot: pharmacyProductLotSchema,
	stockMovement: pharmacyStockMovementSchema,
});
export type DispenseInClinicVaccineResultDto = z.infer<
	typeof dispenseInClinicVaccineResultSchema
>;
