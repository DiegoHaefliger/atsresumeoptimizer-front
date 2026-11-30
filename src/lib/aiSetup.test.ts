import { describe, expect, it } from "vitest";
import type { AiProviderView } from "../api/types";
import { isGoogleViaCompatible, testBlocker, type ProviderDraft } from "./aiSetup";

const gemini: AiProviderView = { provider: "GEMINI", requiresApiKey: true, requiresBaseUrl: false, apiKeySource: "NONE" };
const compatible: AiProviderView = { provider: "OPENAI_COMPATIBLE", requiresApiKey: true, requiresBaseUrl: true, apiKeySource: "NONE" };
const empty: ProviderDraft = { apiKey: "", baseUrl: "", model: "", heavyModel: "" };

describe("aiSetup", () => {
	it("asks for the key before the model, so nobody tests a model without a key", () => {
		expect(testBlocker(gemini, { ...empty, model: "gemini-2.5-flash" })).toBe("Cole a chave de API antes de testar.");
		expect(testBlocker(gemini, { ...empty, apiKey: "AIza123" })).toBe("Escolha o modelo antes de testar.");
		expect(testBlocker(gemini, { ...empty, apiKey: "AIza123", model: "gemini-2.5-flash" })).toBeNull();
	});

	it("accepts a key that is already saved", () => {
		expect(testBlocker({ ...gemini, apiKeySource: "DATABASE" }, { ...empty, model: "gemini-2.5-flash" })).toBeNull();
	});

	it("asks for the base URL first on compatible services", () => {
		expect(testBlocker(compatible, { ...empty, apiKey: "sk-x", model: "m" })).toBe("Informe a URL base antes de testar.");
	});

	it("blocks model names with spaces, which providers reject", () => {
		expect(testBlocker(gemini, { ...empty, apiKey: "AIza123", model: "Gemini 2.5 Pro" })).toBe(
			"O nome do modelo não pode ter espaços.",
		);
	});

	it("spots Gemini configured through the OpenAI compatible option", () => {
		expect(isGoogleViaCompatible(compatible, "https://generativelanguage.googleapis.com/v1beta/openai")).toBe(true);
		expect(isGoogleViaCompatible(compatible, "https://api.groq.com/openai/v1")).toBe(false);
		expect(isGoogleViaCompatible(gemini, "https://generativelanguage.googleapis.com")).toBe(false);
	});
});
