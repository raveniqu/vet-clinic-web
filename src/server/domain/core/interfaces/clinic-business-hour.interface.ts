import type { ClinicBusinessHour } from "../entities/clinic-business-hour.entity";

export interface IClinicBusinessHoursRepository {
	findAll(): Promise<ClinicBusinessHour[]>;
	updateMany(items: readonly ClinicBusinessHour[]): Promise<void>;
}
