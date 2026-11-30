import type { AiProviderView } from "../api/types";

export type ProviderDraft = { apiKey: string; baseUrl: string; model: string; heavyModel: string };

const GOOGLE_HOST = "generativelanguage.googleapis.com";

export function hasKey(provider: AiProviderView, draft: ProviderDraft): boolean {
	return !provider.requiresApiKey || draft.apiKey.trim() !== "" || (provider.apiKeySource ?? "NONE") !== "NONE";
}

export function testBlocker(provider: AiProviderView, draft: ProviderDraft): string | null {
	if (provider.requiresBaseUrl && draft.baseUrl.trim() === "") {
		return "Informe a URL base antes de testar.";
	}
	if (!hasKey(provider, draft)) {
		return "Cole a chave de API antes de testar.";
	}
	if (draft.model.trim() === "") {
		return "Escolha o modelo antes de testar.";
	}
	if (/\s/.test(draft.model.trim())) {
		return "O nome do modelo não pode ter espaços.";
	}
	return null;
}

export function isGoogleViaCompatible(provider: AiProviderView, baseUrl: string): boolean {
	return provider.provider === "OPENAI_COMPATIBLE" && baseUrl.includes(GOOGLE_HOST);
}
