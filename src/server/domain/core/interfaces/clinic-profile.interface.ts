import type { ClinicProfile } from "../entities/clinic-profile.entity";

export interface IClinicProfileRepository {
	findSingleton(): Promise<ClinicProfile | null>;
	update(profile: ClinicProfile): Promise<void>;
}
