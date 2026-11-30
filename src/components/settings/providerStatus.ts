import type { AiFailureKind, AiProviderView } from "../../api/types";
import type { BadgeTone } from "../Badge";

export type ProviderState = "IN_USE" | "CONFIGURED" | "FAILING" | "DISABLED";

export type ProviderHealth = { ok: true } | { ok: false; kind: AiFailureKind; message?: string };

export type ProviderCheck = { typedApiKey: string; baseUrl: string; model: string; inQueue: boolean; health?: ProviderHealth };

export const STATE_ORDER: ProviderState[] = ["IN_USE", "CONFIGURED", "FAILING", "DISABLED"];

const STATE_BADGES: Record<Exclude<ProviderState, "FAILING">, { label: string; tone: BadgeTone }> = {
	IN_USE: { label: "Em uso", tone: "success" },
	CONFIGURED: { label: "Configurado", tone: "orange" },
	DISABLED: { label: "Desabilitado", tone: "neutral" },
};

const FAILURE_LABELS: Record<AiFailureKind, string> = {
	NO_CREDIT: "Sem créditos",
	RATE_LIMIT: "Limite de uso",
	INVALID_MODEL: "Modelo inválido",
	INVALID_KEY: "Chave inválida",
	INVALID_BASE_URL: "URL inválida",
	PERMISSION_DENIED: "Sem permissão",
	TIMEOUT: "Sem resposta",
	UNREACHABLE: "Sem resposta",
	PROVIDER_UNAVAILABLE: "Instável",
	UNKNOWN: "Com erro",
};

const WARNING_FAILURES = new Set<AiFailureKind>(["NO_CREDIT", "RATE_LIMIT", "PROVIDER_UNAVAILABLE"]);

export function isConfigured(provider: AiProviderView, typedApiKey: string, baseUrl: string, model = ""): boolean {
	if (!provider.requiresApiKey) {
		return baseUrl.trim() !== "" && model.trim() !== "";
	}
	const hasKey = provider.apiKeySource !== "NONE" || typedApiKey.trim() !== "";
	const hasBaseUrl = !provider.requiresBaseUrl || baseUrl.trim() !== "";
	return hasKey && hasBaseUrl;
}

export function providerState(provider: AiProviderView, check: ProviderCheck): ProviderState {
	if (!isConfigured(provider, check.typedApiKey, check.baseUrl, check.model)) {
		return "DISABLED";
	}
	if (check.health?.ok === false) {
		return "FAILING";
	}
	return check.inQueue ? "IN_USE" : "CONFIGURED";
}

export function stateBadge(
	state: ProviderState,
	health: ProviderHealth | undefined,
	position: number | null,
	ordered: boolean,
): { label: string; tone: BadgeTone } {
	const badge =
		state === "FAILING" && health?.ok === false
			? { label: FAILURE_LABELS[health.kind], tone: (WARNING_FAILURES.has(health.kind) ? "warning" : "error") as BadgeTone }
			: STATE_BADGES[state === "FAILING" ? "CONFIGURED" : state];
	if (position === null || !ordered) {
		return badge;
	}
	return state === "IN_USE" ? { ...badge, label: `${position}º em uso` } : { ...badge, label: `${position}º · ${badge.label.toLowerCase()}` };
}
