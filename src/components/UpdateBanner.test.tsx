import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UPDATE_REMINDER_MS, UpdateBanner } from "./UpdateBanner";

let version: Record<string, unknown> | null = null;

vi.mock("../lib/useAppVersion", () => ({ useAppVersion: () => version }));

beforeEach(() => {
	vi.useFakeTimers();
	localStorage.clear();
	version = { current: "1.1.14", latest: "1.1.15", updateAvailable: true, releaseUrl: "https://example.com/release" };
});
afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

describe("UpdateBanner", () => {
	it("shows on every start, even if it was dismissed in an earlier session", () => {
		localStorage.setItem("ats-dismissed-update", "1.1.15");

		render(<UpdateBanner />);

		expect(screen.getByText(/Versão 1.1.15 disponível/)).toBeTruthy();
	});

	it("hides on Agora não and comes back after 6 hours", async () => {
		render(<UpdateBanner />);
		fireEvent.click(screen.getByRole("button", { name: "Agora não" }));
		expect(screen.queryByText(/Versão 1.1.15 disponível/)).toBeNull();

		await act(async () => {
			await vi.advanceTimersByTimeAsync(UPDATE_REMINDER_MS - 1000);
		});
		expect(screen.queryByText(/Versão 1.1.15 disponível/)).toBeNull();

		await act(async () => {
			await vi.advanceTimersByTimeAsync(2000);
		});
		expect(screen.getByText(/Versão 1.1.15 disponível/)).toBeTruthy();
	});

	it("stays hidden when there is no update", () => {
		version = { current: "1.1.15", latest: "1.1.15", updateAvailable: false };

		render(<UpdateBanner />);

		expect(screen.queryByText(/disponível/)).toBeNull();
	});
});
