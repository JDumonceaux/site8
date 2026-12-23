import { createQueryClient } from "./queryClient";

describe("createQueryClient", () => {
	test("does not retry mutations, so one save is sent once", () => {
		expect.assertions(1);

		const client = createQueryClient();

		expect(client.getDefaultOptions().mutations?.retry).toBe(0);
	});
});
