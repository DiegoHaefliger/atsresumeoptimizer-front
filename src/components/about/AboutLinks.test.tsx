import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AboutLinks } from "./AboutLinks";

afterEach(cleanup);

describe("AboutLinks", () => {
	it("copies the author e-mail when its card is clicked, instead of opening a link", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.assign(navigator, { clipboard: { writeText } });
		render(<AboutLinks />);

		fireEvent.click(screen.getByRole("button", { name: /E-mail/ }));

		expect(writeText).toHaveBeenCalledWith("diegohaefliger@hotmail.com");
		await waitFor(() => expect(screen.getAllByText("E-mail copiado").length).toBeGreaterThan(0));
	});

	it("keeps the other cards as links that open in a new tab", () => {
		render(<AboutLinks />);

		const github = screen.getByRole("link", { name: /GitHub/ });
		expect(github.getAttribute("target")).toBe("_blank");
		expect(screen.queryByRole("link", { name: /E-mail/ })).toBeNull();
	});
});
