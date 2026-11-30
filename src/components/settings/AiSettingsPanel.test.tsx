import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AiSettingsView } from "../../api/types";
import { AiSettingsPanel } from "./AiSettingsPanel";

const settings: AiSettingsView = {
	temperature: 0.1,
	maxOutputTokens: 2000,
	timeoutSeconds: 120,
	encryptionAvailable: true,
	providers: [
		{
			provider: "GEMINI",
			label: "Google Gemini",
			enabled: false,
			requiresApiKey: true,
			requiresBaseUrl: false,
			suggestedModels: ["gemini-2.5-flash"],
			model: "gemini-2.5-flash",
			apiKeySource: "NONE",
		},
		{
			provider: "OPENAI_COMPATIBLE",
			label: "Compatível com OpenAI (Groq, OpenRouter, DeepSeek...)",
			enabled: false,
			requiresApiKey: true,
			requiresBaseUrl: true,
			suggestedModels: [],
			apiKeySource: "NONE",
		},
	],
};

const apiPostJson = vi.fn();

vi.mock("../../api/client", () => ({
	apiGet: vi.fn(() => Promise.resolve(settings)),
	apiPostJson: (...args: unknown[]) => apiPostJson(...args),
	apiPutJson: vi.fn(),
	errorMessage: (_err: unknown, fallback: string) => fallback,
}));

afterEach(() => {
	cleanup();
	apiPostJson.mockReset();
});

async function renderPanel() {
	apiPostJson.mockResolvedValue({ provider: "GEMINI", source: "SUGGESTED", models: ["gemini-2.5-flash"] });
	render(<AiSettingsPanel />);
	return screen.findByRole("button", { name: "Testar conexão" });
}

describe("AiSettingsPanel", () => {
	it("keeps the test locked until the key is pasted, and says why", async () => {
		const testButton = await renderPanel();

		expect((testButton as HTMLButtonElement).disabled).toBe(true);
		expect(screen.getByText("Cole a chave de API antes de testar.")).toBeTruthy();

		fireEvent.change(screen.getByLabelText("Chave de API"), { target: { value: "AIzaSyChaveDeTesteComTamanhoBom" } });

		expect((testButton as HTMLButtonElement).disabled).toBe(false);
		expect(screen.queryByText("Cole a chave de API antes de testar.")).toBeNull();
	});

	it("shows the explained failure from the server and no side summary", async () => {
		const testButton = await renderPanel();
		fireEvent.change(screen.getByLabelText("Chave de API"), { target: { value: "AIzaSyChaveDeTesteComTamanhoBom" } });
		apiPostJson.mockResolvedValueOnce({
			success: false,
			provider: "GEMINI",
			model: "gemini-2.5-flash",
			latencyMs: 80,
			message: "O Google Gemini recusou a chave de API.",
		});

		fireEvent.click(testButton);

		expect((await screen.findByRole("alert")).textContent).toContain("O Google Gemini recusou a chave de API.");
		expect(document.querySelector(".settings-aside")).toBeNull();
	});

	it("suggests the Gemini provider when its URL is typed in the compatible option", async () => {
		await renderPanel();
		fireEvent.click(screen.getByRole("button", { name: /Compatível com OpenAI/ }));
		fireEvent.change(screen.getByLabelText(/^URL base/), {
			target: { value: "https://generativelanguage.googleapis.com/v1beta/openai" },
		});

		expect(screen.getByRole("button", { name: "Usar o Google Gemini" })).toBeTruthy();
	});
});
