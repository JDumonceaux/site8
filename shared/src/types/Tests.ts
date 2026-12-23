import * as v from "valibot";
import type { Metadata } from "./Metadata.js";

const integerSchema = v.pipe(v.number(), v.integer());
const tagsSchema = v.array(v.string());

export const TestCodeSchema = v.object({
	content: v.string(),
	id: v.pipe(v.number(), v.integer(), v.minValue(1)),
	type: v.string(),
});

export const TestSchema = v.object({
	code: v.optional(v.array(TestCodeSchema)),
	comments: v.optional(v.string()),
	id: v.pipe(v.number(), v.integer(), v.minValue(1)),
	name: v.pipe(v.string(), v.minLength(1)),
	tags: v.optional(tagsSchema),
});

export const TestGroupSchema = v.object({
	comments: v.optional(v.string()),
	id: v.pipe(v.number(), v.integer(), v.minValue(1)),
	items: v.optional(v.array(TestSchema)),
	name: v.pipe(v.string(), v.minLength(1)),
	sectionId: v.optional(integerSchema),
	sectionName: v.optional(v.string()),
	tags: v.optional(tagsSchema),
});

export const TestSectionSchema = v.object({
	description: v.optional(v.string()),
	groups: v.optional(v.array(TestGroupSchema)),
	id: v.pipe(v.number(), v.integer(), v.minValue(1)),
	name: v.pipe(v.string(), v.minLength(1)),
});

// Some stored code items have no id, so an unchanged save must accept that.
const testCodeInputSchema = v.object({
	...TestCodeSchema.entries,
	id: v.optional(TestCodeSchema.entries.id),
});
const testNameSchema = v.pipe(v.string(), v.minLength(1));

/**
 * The `item` in the body of PUT /api/tests/:id: the fields the edit dialog
 * can change. A missing key leaves the stored value alone; `null` clears it.
 * Moving a test to another group sends an empty object.
 */
export const TestInputSchema = v.object({
	code: v.nullish(v.array(testCodeInputSchema)),
	comments: v.nullish(v.string()),
	name: v.optional(testNameSchema),
	tags: v.nullish(tagsSchema),
});

export type TestCode = v.InferOutput<typeof TestCodeSchema>;
export type TestInput = v.InferOutput<typeof TestInputSchema>;
export type Test = v.InferOutput<typeof TestSchema>;
export type TestGroup = v.InferOutput<typeof TestGroupSchema>;
export type TestSection = v.InferOutput<typeof TestSectionSchema>;

/**
 * Test item shape in tests.json, which includes group linkage.
 */
export type TestFileItem = Test & {
	readonly groupId: number;
};

/**
 * Group shape in tests.json, where sectionId is required.
 */
export type TestFileGroup = TestGroup & {
	readonly sectionId: number;
};

/**
 * Section shape in tests.json.
 */
export type TestFileSection = TestSection;

/**
 * Raw tests data file structure persisted on disk.
 */
export type TestFile = {
	readonly groups: readonly TestFileGroup[];
	readonly items: readonly TestFileItem[];
	readonly metadata: Metadata;
	readonly sections: readonly TestFileSection[];
};

/**
 * Tests collection type with groups and sections
 */
export type Tests = {
	readonly metadata: Metadata;
	readonly sections?: TestSection[];
};

/**
 * TestGroup with item count for sections list
 */
export type TestsSectionGroup = {
	readonly comments?: string;
	readonly id: number;
	readonly itemCount: number;
	readonly name: string;
	readonly sectionId?: number;
	readonly sectionName?: string;
	readonly tags?: string[];
};

/**
 * TestSection with groups including item counts
 */
export type TestsSection = {
	readonly description?: string;
	readonly groups: TestsSectionGroup[];
	readonly id: number;
	readonly name: string;
};
