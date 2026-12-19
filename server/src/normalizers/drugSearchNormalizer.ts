import { z } from "zod";
import type { DrugSearchResult } from "@med-safety/shared";

const RawOpenFdaSearchItemSchema = z
    .object({
        set_id: z.string(),
        boxed_warning: z.array(z.string()).optional(),
        openfda: z
            .object({
                brand_name: z.array(z.string()).optional(),
                generic_name: z.array(z.string()).optional(),
                substance_name: z.array(z.string()).optional(),
                route: z.array(z.string()).optional(),
                manufacturer_name: z.array(z.string()).optional(),
                product_type: z.array(z.string()).optional()
            })
            .optional()
    });

function cleanStringArray(items?: string[]): string[] {
    if (!items) return [];

    const trimmed = items
        .map((text) => text.trim())             // remove leading/trailing spaces
        .filter((text) => text.length > 0);     // drop empty strings like ""

    const unique = Array.from(new Set(trimmed));    // remove exact duplicates

    return unique.sort((a, b) => a.length - b.length);  // shortest string first
}

export function normalizeSearchItem(raw: unknown): DrugSearchResult | null {
    const parsed = RawOpenFdaSearchItemSchema.safeParse(raw);
    if (!parsed.success) {
        return null;
    }

    const openfda = parsed.data.openfda;
    const manufacturers =  cleanStringArray(openfda?.manufacturer_name);
    const productTypes =  cleanStringArray(openfda?.product_type);
    const boxedWarnings = cleanStringArray(parsed.data.boxed_warning);

    return {
        setId: parsed.data.set_id,
        brandNames: cleanStringArray(openfda?.brand_name),
        genericNames: cleanStringArray(openfda?.generic_name),
        substanceNames: cleanStringArray(openfda?.substance_name),
        routes: cleanStringArray(openfda?.route),
        manufacturerName: manufacturers[0] ?? null,
        productType: productTypes[0] ?? null,
        hasBoxedWarning: boxedWarnings.length > 0
    };
}

export function normalizeSearchResults(rawItems: unknown[]): DrugSearchResult[] {
    const valid: DrugSearchResult[] = [];

    for (const item of rawItems) {
        const normalized = normalizeSearchItem(item);
        if (normalized !== null) {
            valid.push(normalized);
        }
    }

    return valid;
}