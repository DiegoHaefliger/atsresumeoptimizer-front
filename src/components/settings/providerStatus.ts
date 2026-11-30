import type { AiProviderView } from "../../api/types";
import type { BadgeTone } from "../Badge";

export type ProviderState = "IN_USE" | "CONFIGURED" | "NO_RESPONSE" | "DISABLED";

export type ProviderCheck = { typedApiKey: string; baseUrl: string; model: string; inQueue: boolean; reachable?: boolean };

export const STATE_ORDER: ProviderState[] = ["IN_USE", "CONFIGURED", "NO_RESPONSE", "DISABLED"];

const STATE_BADGES: Record<ProviderState, { label: string; tone: BadgeTone }> = {
	IN_USE: { label: "Em uso", tone: "success" },
	CONFIGURED: { label: "Configurado", tone: "orange" },
	NO_RESPONSE: { label: "Sem resposta", tone: "error" },
	DISABLED: { label: "Desabilitado", tone: "neutral" },
};

export function isConfigured(provider: AiProviderView, typedApiKey: string, baseUrl: string, model = ""): boolean {
	if (!provider.requiresApiKey) {
		return baseUrl.trim() !== "" && model.trim() !== "";
	}
	const hasKey = provider.apiKeySource !== "NONE" || typedApiKey.trim() !== "";
	const hasBaseUrl = !provider.requiresBaseUrl || baseUrl.trim() !== "";
	return hasKey && hasBaseUrl;
}

export function providerState(provider: AiProviderView, check: ProviderCheck): ProviderState {
	const configured = isConfigured(provider, check.typedApiKey, check.baseUrl, check.model);
	if (!configured) {
		return "DISABLED";
	}
	if (check.reachable === false) {
		return "NO_RESPONSE";
	}
	return check.inQueue ? "IN_USE" : "CONFIGURED";
}

export function stateBadge(state: ProviderState, position: number | null, ordered: boolean): { label: string; tone: BadgeTone } {
	const badge = STATE_BADGES[state];
	if (position === null || !ordered) {
		return badge;
	}
	return state === "IN_USE" ? { ...badge, label: `${position}º em uso` } : { ...badge, label: `${position}º · ${badge.label.toLowerCase()}` };
}
