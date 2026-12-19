import { z } from "zod";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    normalizeSearchItem,
    normalizeSearchResults,
} from "../src/normalizers/drugSearchNormalizer.js";

const sampleSchema = z
    .object({
        results_lisinopril: z.array(z.unknown()),
        results_advil: z.array(z.unknown()),
        sparse_edge_case: z.array(z.unknown()),
        broken_case: z.array(z.unknown())
    });

const rawText = readFileSync(new URL("./fixtures/openfda-samples.json", import.meta.url), "utf-8");
const samples = sampleSchema.parse(JSON.parse(rawText));

const lisinoprilRaw = samples.results_lisinopril[0];
const advilRaw = samples.results_advil[0];
const sparseRaw = samples.sparse_edge_case[0];
const brokenRaw = samples.broken_case[0];

describe("drugSearchNormalizer", () => {
    it ("normalizes Lisinopril correctly", () => {
        const result = normalizeSearchItem(lisinoprilRaw);

        // ensures that result isn't null, therefore informing us that it is of type DrugSearchResult
        assert.ok(result, "Expected Lisinopril to normalize into an object");

        // hasBoxedWarning = true
        assert.equal(result.hasBoxedWarning, true);

        // productType = "HUMAN PRESCRIPTION DRUG"
        assert.equal(result.productType, "HUMAN PRESCRIPTION DRUG");

        // substanceName = ["LISINOPRIL", "HYDROCHLOROTHIAZIDE"]
        assert.deepEqual(result.substanceNames, ["LISINOPRIL", "HYDROCHLOROTHIAZIDE"]);

        // manufacturer name is populated
        assert.equal(result.manufacturerName, "St. Mary's Medical Park Pharmacy");
    });

    it ("normalizes Advil correctly", () => {
        const result = normalizeSearchItem(advilRaw);

        // ensures that result isn't null, therefore informing us that it is of type DrugSearchResult
        assert.ok(result, "Expected Advil to normalize into an object");

        // hasBoxedWarning = false
        assert.equal(result.hasBoxedWarning, false);

        // productType = "HUMAN OTC DRUG"
        assert.equal(result.productType, "HUMAN OTC DRUG");

        // brandNames[0] = "Advil Dual Action with Acetaminophen"
        assert.equal(result.brandNames[0], "Advil Dual Action with Acetaminophen");
    });

    it ("normalizes sparse case accordingly", () => {
        const result = normalizeSearchItem(sparseRaw);

        // ensures that result isn't null, therefore informing us that it is of type DrugSearchResult
        assert.ok(result, "Expected sparse case to normalize into an object");

        // setId = "00c1353245"
        assert.equal(result.setId, "00c1353245");

        // empty arrays []
        assert.deepEqual(result.brandNames, []);
        assert.deepEqual(result.genericNames, []);
        assert.deepEqual(result.substanceNames, []);
        assert.deepEqual(result.routes, []);

        // manufacturerName = null, productType = null
        assert.equal(result.manufacturerName, null);
        assert.equal(result.productType, null);

        // hasBoxedWarning = false
        assert.equal(result.hasBoxedWarning, false);
    });

    it ("returns null on bad entries", () => {
        const result = normalizeSearchItem(brokenRaw);

        // return = null
        assert.strictEqual(result, null);
    });

    it ("skips invalid entries in a batch and returns the 3 valid results", () => {
        const result = normalizeSearchResults([lisinoprilRaw, advilRaw, sparseRaw, brokenRaw]);

        // result.length = 3
        assert.equal(result.length, 3);

        // lisinopril setId is correct
        assert.equal(result[0]?.setId, "00b266d9-ac4a-e931-e063-6294a90a6a0b");

        // advil setId is correct
        assert.equal(result[1]?.setId, "030d9bca-a934-6ef9-e063-6394a90a8277");

        // sparse case setId is correct
        assert.equal(result[2]?.setId, "00c1353245");
    });
});