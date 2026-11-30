import type { AiProvider, AiProviderView } from "../../api/types";
import { Badge } from "../Badge";
import { ChevronDownIcon, ChevronUpIcon } from "../icons";
import { ProviderLogo } from "./ProviderLogo";
import { STATE_ORDER, stateBadge, type ProviderHealth, type ProviderState } from "./providerStatus";

type ProviderListProps = {
	providers: AiProviderView[];
	queue: AiProvider[];
	selected: AiProvider;
	models: Record<string, string>;
	stateOf: (provider: AiProviderView) => ProviderState;
	healthOf: (provider: AiProviderView) => ProviderHealth | undefined;
	onSelect: (provider: AiProvider) => void;
	onMove: (provider: AiProvider, offset: -1 | 1) => void;
};

const SHORT_LABELS: Partial<Record<AiProvider, string>> = {
	ANTHROPIC: "Anthropic",
	OLLAMA: "Ollama",
	OPENAI_COMPATIBLE: "Compatível com OpenAI",
};

const shortLabel = (provider: AiProviderView) => SHORT_LABELS[provider.provider as AiProvider] ?? provider.label ?? "";

export function ProviderList({ providers, queue, selected, models, stateOf, healthOf, onSelect, onMove }: ProviderListProps) {
	const inUse = queue
		.map((id) => providers.find((provider) => provider.provider === id))
		.filter((provider): provider is AiProviderView => provider !== undefined);
	const byName = (a: AiProviderView, b: AiProviderView) => shortLabel(a).localeCompare(shortLabel(b), "pt-BR");
	const notInUse = providers.filter((provider) => !queue.includes(provider.provider as AiProvider));
	const others = [...notInUse].sort(
		(a, b) => STATE_ORDER.indexOf(stateOf(a)) - STATE_ORDER.indexOf(stateOf(b)) || byName(a, b),
	);
	const ordered = inUse.length > 1;


	function item(provider: AiProviderView, orderIndex?: number) {
		const id = provider.provider as AiProvider;
		const position = queue.indexOf(id);
		const state = stateBadge(stateOf(provider), healthOf(provider), position >= 0 ? position + 1 : null, ordered);
		const isSelected = id === selected;
		return (
			<li key={id} className={`provider-item${isSelected ? " provider-item-selected" : ""}`}>
				<button type="button" className="provider-item-select" aria-current={isSelected ? "true" : undefined} onClick={() => onSelect(id)}>
					<span className="provider-item-avatar" aria-hidden="true">
						<ProviderLogo provider={id} />
					</span>
					<span className="provider-item-text">
						<span className="provider-item-name">{shortLabel(provider)}</span>
						<span className="provider-item-detail">{models[id] || "sem modelo"}</span>
					</span>
					<Badge tone={state.tone}>{state.label}</Badge>
				</button>
				{orderIndex !== undefined && (
					<span className="provider-item-order">
						<button type="button" className="btn-icon" onClick={() => onMove(id, -1)} disabled={orderIndex === 0} aria-label={`Subir ${shortLabel(provider)}`}>
							<ChevronUpIcon />
						</button>
						<button
							type="button"
							className="btn-icon"
							onClick={() => onMove(id, 1)}
							disabled={orderIndex === inUse.length - 1}
							aria-label={`Descer ${shortLabel(provider)}`}
						>
							<ChevronDownIcon />
						</button>
					</span>
				)}
			</li>
		);
	}

	return (
		<nav className="panel provider-list" aria-label="Provedores de IA">
			<div className="panel-header">
				<h2>Provedores</h2>
				<p>{ordered ? "Usados na ordem abaixo: se o 1º falhar, o próximo assume." : "Clique num provedor pra configurar."}</p>
			</div>
			<ul className="provider-items">
				{inUse.map((provider, index) => item(provider, ordered ? index : undefined))}
				{inUse.length > 0 && others.length > 0 && <li className="provider-items-divider" aria-hidden="true" />}
				{others.map((provider) => item(provider))}
			</ul>
		</nav>
	);
}
