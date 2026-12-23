import type { Place } from "@site8/shared";
import type * as v from "valibot";

/**
 * Joins the messages of a failed place check, such as
 * "Latitude must be between -90 and 90.", for the client to show as is.
 */
export const describePlaceIssues = (
	issues: readonly v.BaseIssue<unknown>[],
): string => issues.map((issue) => issue.message).join(" ");

/**
Result of a change to one place, found by id.
*/
export type PlaceChangeResult = "done" | "duplicate-id" | "not-found";

type PlaceLocation = {
	// Index of the place, or -1 when there is a problem.
	readonly index: number;
	readonly problem?: Exclude<PlaceChangeResult, "done">;
};

/**
 * Finds the index of the only place with this id. Two places sharing an id
 * would make an edit or delete hit the wrong one, so that is reported apart.
 */
export const locatePlace = (
	items: readonly Place[],
	id: number,
): PlaceLocation => {
	const firstIndex = items.findIndex((item) => item.id === id);

	if (firstIndex === -1) {
		return { index: -1, problem: "not-found" };
	}

	return items.findLastIndex((item) => item.id === id) === firstIndex
		? { index: firstIndex }
		: { index: -1, problem: "duplicate-id" };
};

/**
Next id after the highest one, so a deleted place's id is never reused.
*/
export const getNextPlaceId = (items: readonly Place[]): number =>
	items.reduce((highest, item) => Math.max(highest, item.id), 0) + 1;

/**
Parses a route id; returns undefined unless it is a positive integer.
*/
export const parsePlaceId = (value: unknown): number | undefined => {
	const id = Number(value);
	return Number.isSafeInteger(id) && id > 0 ? id : undefined;
};
