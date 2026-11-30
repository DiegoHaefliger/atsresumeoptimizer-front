import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PROVIDER_GUIDES } from "../../lib/apiKeyGuides";
import { ApiKeyGuide } from "./ApiKeyGuide";

const guide = PROVIDER_GUIDES.GEMINI!;

afterEach(cleanup);

function details() {
	return screen.getByText(/Como conseguir o acesso/).closest("details") as HTMLDetailsElement;
}

describe("ApiKeyGuide", () => {
	it("starts open when there is no key yet and closed when one is saved", () => {
		const { rerender } = render(<ApiKeyGuide guide={guide} providerLabel="Google Gemini" open />);
		expect(details().open).toBe(true);

		rerender(<ApiKeyGuide key="saved" guide={guide} providerLabel="Google Gemini" open={false} />);
		expect(details().open).toBe(false);
	});

	it("expands and collapses when the header is clicked", () => {
		render(<ApiKeyGuide guide={guide} providerLabel="Google Gemini" open={false} />);

		details().open = true;
		fireEvent(details(), new Event("toggle"));
		expect(details().open).toBe(true);

		details().open = false;
		fireEvent(details(), new Event("toggle"));
		expect(details().open).toBe(false);
	});
});
