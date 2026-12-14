import type {
	GeoAddressSuggestionRecord,
	GeoDistrictItemRecord,
	GeoPostalLookupRecord,
	GeoProvinceRecord,
	GeoSubdistrictItemRecord,
} from "#/server/domain/core/interfaces/geo-thai.interface";
import type {
	GeoAddressSuggestionDto,
	GeoDistrictItemDto,
	GeoPostalLookupResultDto,
	GeoProvinceDto,
	GeoSubdistrictItemDto,
} from "#/shared/schemas/core/core-responses.schema";

export class GeoThaiMapper {
	static toProvinceDto(record: GeoProvinceRecord): GeoProvinceDto {
		return {
			code: record.code,
			nameEn: record.nameEn,
			nameTh: record.nameTh,
		};
	}

	static toDistrictDto(record: GeoDistrictItemRecord): GeoDistrictItemDto {
		return {
			id: record.id,
			nameEn: record.nameEn,
			nameTh: record.nameTh,
			provinceNameEn: record.provinceNameEn,
			provinceNameTh: record.provinceNameTh,
			displayText: record.displayText,
		};
	}

	static toSubdistrictDto(
		record: GeoSubdistrictItemRecord,
	): GeoSubdistrictItemDto {
		return {
			id: record.id,
			nameEn: record.nameEn,
			nameTh: record.nameTh,
			districtNameEn: record.districtNameEn,
			districtNameTh: record.districtNameTh,
			provinceNameEn: record.provinceNameEn,
			provinceNameTh: record.provinceNameTh,
			postalCode: record.postalCode,
			displayText: record.displayText,
		};
	}

	static toSuggestionDto(
		record: GeoAddressSuggestionRecord,
	): GeoAddressSuggestionDto {
		return {
			id: record.id,
			subdistrict: record.subdistrict,
			district: record.district,
			province: record.province,
			postalCode: record.postalCode,
			displayText: record.displayText,
		};
	}

	static toPostalLookupDto(
		record: GeoPostalLookupRecord,
	): GeoPostalLookupResultDto {
		return {
			postalCode: record.postalCode,
			province: record.province,
			district: record.district,
		};
	}
}
