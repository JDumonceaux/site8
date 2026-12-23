import * as v from "valibot";

/**
 * Common validation schemas for form fields
 * These can be composed into larger schemas or used individually
 */

// ============================================================================
// Text Field Schemas
// ============================================================================

/**
 * Required string field
 */
export const requiredString = (message = "This field is required") =>
	v.pipe(v.string(), v.minLength(1, message));

/**
 * Optional string field
 */
export const optionalString = v.optional(v.string());

// ============================================================================
// Number Schemas
// ============================================================================

/**
 * Accepts a number, or a string converted with `Number()`
 */
const numberInput = v.union([
	v.number(),
	v.pipe(v.string(), v.transform(Number)),
]);

/**
 * Required number field
 */
export const requiredNumber = (message = "Please enter a valid number") =>
	v.pipe(numberInput, v.number(message));

/**
 * Optional number field
 */
export const optionalNumber = v.optional(v.pipe(numberInput));
