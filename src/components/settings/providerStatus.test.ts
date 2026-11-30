import { describe, expect, it } from "vitest";
import type { AiProviderView } from "../../api/types";
import { isConfigured, providerState } from "./providerStatus";

const ollama: AiProviderView = { provider: "OLLAMA", requiresApiKey: false, requiresBaseUrl: true, apiKeySource: "NONE" };
const gemini: AiProviderView = { provider: "GEMINI", requiresApiKey: true, requiresBaseUrl: false, apiKeySource: "NONE" };

describe("isConfigured", () => {
	it("counts Ollama as configured once address and model are filled", () => {
		expect(isConfigured(ollama, "", "http://localhost:11434", "llama3.1:8b")).toBe(true);
		expect(isConfigured(ollama, "", "http://localhost:11434", "")).toBe(false);
		expect(isConfigured(ollama, "", "", "llama3.1:8b")).toBe(false);
	});

	it("counts a key provider as configured with a saved or typed key", () => {
		expect(isConfigured(gemini, "", "")).toBe(false);
		expect(isConfigured(gemini, "AIza123", "")).toBe(true);
		expect(isConfigured({ ...gemini, apiKeySource: "DATABASE" }, "", "")).toBe(true);
	});
});

describe("providerState", () => {
	const base = { typedApiKey: "", baseUrl: "http://localhost:11434", model: "llama3.1:8b", inQueue: false };

	it("marks a configured Ollama that does not answer as no response, in use or not", () => {
		expect(providerState(ollama, { ...base, reachable: false })).toBe("NO_RESPONSE");
		expect(providerState(ollama, { ...base, inQueue: true, reachable: false })).toBe("NO_RESPONSE");
		expect(providerState(ollama, { ...base, reachable: true })).toBe("CONFIGURED");
		expect(providerState(ollama, { ...base, inQueue: true, reachable: true })).toBe("IN_USE");
		expect(providerState(ollama, { ...base, model: "", reachable: false })).toBe("DISABLED");
	});

	it("marks a saved key that the provider rejects as no response", () => {
		const saved = { ...gemini, apiKeySource: "DATABASE" as const };
		expect(providerState(saved, { ...base, reachable: false })).toBe("NO_RESPONSE");
		expect(providerState(saved, { ...base })).toBe("CONFIGURED");
		expect(providerState(gemini, { ...base, reachable: false })).toBe("DISABLED");
	});
});
