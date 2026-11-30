import { describe, expect, it } from "vitest";
import type { AiProviderView } from "../../api/types";
import { isConfigured, providerState, stateBadge } from "./providerStatus";

const ollama: AiProviderView = { provider: "OLLAMA", requiresApiKey: false, requiresBaseUrl: true, apiKeySource: "NONE" };
const gemini: AiProviderView = { provider: "GEMINI", requiresApiKey: true, requiresBaseUrl: false, apiKeySource: "NONE" };
const anthropic: AiProviderView = { provider: "ANTHROPIC", requiresApiKey: true, requiresBaseUrl: false, apiKeySource: "DATABASE" };

describe("isConfigured", () => {
	it("counts Ollama as configured once address and model are filled", () => {
		expect(isConfigured(ollama, "", "http://localhost:11434", "llama3.1:8b")).toBe(true);
		expect(isConfigured(ollama, "", "http://localhost:11434", "")).toBe(false);
	});

	it("counts a key provider as configured with a saved or typed key", () => {
		expect(isConfigured(gemini, "", "")).toBe(false);
		expect(isConfigured(gemini, "AIza123", "")).toBe(true);
		expect(isConfigured(anthropic, "", "")).toBe(true);
	});
});

describe("providerState", () => {
	const base = { typedApiKey: "", baseUrl: "http://localhost:11434", model: "llama3.1:8b", inQueue: false };

	it("only fails a configured provider, and only with a known failure", () => {
		expect(providerState(ollama, { ...base, health: { ok: false, kind: "UNREACHABLE" } })).toBe("FAILING");
		expect(providerState(ollama, { ...base, health: { ok: true } })).toBe("CONFIGURED");
		expect(providerState(ollama, { ...base })).toBe("CONFIGURED");
		expect(providerState(ollama, { ...base, model: "", health: { ok: false, kind: "UNREACHABLE" } })).toBe("DISABLED");
		expect(providerState(anthropic, { ...base, inQueue: true, health: { ok: true } })).toBe("IN_USE");
	});
});

describe("stateBadge", () => {
	it("names the real problem instead of calling everything no response", () => {
		expect(stateBadge("FAILING", { ok: false, kind: "NO_CREDIT" }, null, false)).toEqual({ label: "Sem créditos", tone: "warning" });
		expect(stateBadge("FAILING", { ok: false, kind: "RATE_LIMIT" }, null, false).tone).toBe("warning");
		expect(stateBadge("FAILING", { ok: false, kind: "INVALID_KEY" }, null, false).tone).toBe("error");
		expect(stateBadge("FAILING", { ok: false, kind: "INVALID_KEY" }, null, false).label).toBe("Chave inválida");
		expect(stateBadge("FAILING", { ok: false, kind: "UNREACHABLE" }, null, false).label).toBe("Sem resposta");
		expect(stateBadge("FAILING", { ok: false, kind: "UNKNOWN" }, null, false).label).toBe("Com erro");
		expect(stateBadge("FAILING", { ok: false, kind: "NO_CREDIT" }, 2, true).label).toBe("2º · sem créditos");
	});
});
