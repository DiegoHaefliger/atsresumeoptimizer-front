import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SettingsPage } from "./SettingsPage";

vi.mock("../components/settings/AiSettingsPanel", () => ({ AiSettingsPanel: () => <p>painel-ia</p> }));
vi.mock("../components/settings/NotificationSettingsPanel", () => ({ NotificationSettingsPanel: () => <p>painel-notificacoes</p> }));
vi.mock("../components/settings/GoogleCalendarSettings", () => ({ GoogleCalendarSettings: () => <p>painel-google</p> }));
vi.mock("../components/settings/DatabaseSettingsPanel", () => ({ DatabaseSettingsPanel: () => <p>painel-banco</p> }));
vi.mock("../components/settings/OnboardingToggle", () => ({ OnboardingToggle: () => null }));
vi.mock("../lib/useDesktopDatabase", () => ({ useDesktopDatabase: () => ({ data: null }) }));

function Where() {
	const location = useLocation();
	return <p data-testid="where">{location.pathname + location.search}</p>;
}

function renderAt(path: string) {
	render(
		<MemoryRouter initialEntries={[path]}>
			<Where />
			<Routes>
				<Route path="*" element={<SettingsPage />} />
			</Routes>
		</MemoryRouter>,
	);
}

afterEach(cleanup);

describe("SettingsPage", () => {
	it("keeps Google Agenda in its own tab, apart from Notificações", () => {
		renderAt("/settings/google");

		expect(screen.getByText("painel-google")).toBeTruthy();
		expect(screen.queryByText("painel-notificacoes")).toBeNull();
		expect(screen.getByRole("tab", { name: "Google Agenda" })).toBeTruthy();
	});

	it("does not show Google Agenda inside Notificações", () => {
		renderAt("/settings/notifications");

		expect(screen.getByText("painel-notificacoes")).toBeTruthy();
		expect(screen.queryByText("painel-google")).toBeNull();
	});

	it("sends the return from the Google sign-in to the Google tab, keeping the result", () => {
		renderAt("/settings/notifications?google=connected");

		expect(screen.getByText("painel-google")).toBeTruthy();
		expect(screen.getByTestId("where").textContent).toBe("/settings/google?google=connected");
	});
});
