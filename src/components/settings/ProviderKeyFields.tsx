import type { AiProviderView } from "../../api/types";
import { cleanApiKey, keyProblem, type KeyOrigin } from "../../lib/apiKeyCheck";
import { COMPATIBLE_PRESETS, PROVIDER_GUIDES, presetForBaseUrl } from "../../lib/apiKeyGuides";
import { isGoogleViaCompatible } from "../../lib/aiSetup";
import { AlertCircleIcon } from "../icons";
import { ApiKeyGuide } from "./ApiKeyGuide";

const GEMINI_ORIGIN: KeyOrigin = { provider: "GEMINI", label: "Google Gemini" };

type ProviderKeyFieldsProps = {
	provider: AiProviderView;
	apiKey: string;
	baseUrl: string;
	onApiKeyChange: (value: string) => void;
	onBaseUrlChange: (value: string) => void;
	onMoveKey: (origin: KeyOrigin, key: string) => void;
};

export function ProviderKeyFields({
	provider,
	apiKey,
	baseUrl,
	onApiKeyChange,
	onBaseUrlChange,
	onMoveKey,
}: ProviderKeyFieldsProps) {
	const compatible = provider.provider === "OPENAI_COMPATIBLE";
	const preset = compatible ? presetForBaseUrl(baseUrl) : undefined;
	const guide = compatible ? preset : PROVIDER_GUIDES[provider.provider ?? "OPENAI"];
	const guideLabel = preset?.label ?? provider.label ?? "";
	const hasSavedKey = provider.apiKeySource !== undefined && provider.apiKeySource !== "NONE";
	const problem = keyProblem(provider.provider ?? "OPENAI", apiKey, preset?.id);

	return (
		<>
			{compatible && (
				<div className="preset-picker" role="group" aria-label="Serviço compatível com OpenAI">
					<span className="field-hint">Qual serviço você vai usar?</span>
					<div className="preset-picker-options">
						{COMPATIBLE_PRESETS.map((item) => (
							<button
								key={item.id}
								type="button"
								className={`btn-secondary btn-small${preset?.id === item.id ? " preset-picker-active" : ""}`}
								aria-pressed={preset?.id === item.id}
								onClick={() => onBaseUrlChange(item.baseUrl)}
							>
								{item.label}
							</button>
						))}
					</div>
					{!preset && (
						<span className="field-hint">
							Outro serviço? Informe a URL base que a documentação dele indica pra clientes OpenAI.
						</span>
					)}
				</div>
			)}

			{provider.requiresApiKey && (
				<label>
					Chave de API
					<input
						type="password"
						autoComplete="off"
						spellCheck={false}
						value={apiKey}
						onChange={(event) => onApiKeyChange(cleanApiKey(event.target.value))}
						placeholder={provider.apiKeyHint ? `Atual: ${provider.apiKeyHint}` : "Cole a chave aqui (Ctrl+V)"}
					/>
					{apiKey === "" && hasSavedKey && (
						<span className="field-hint">Chave salva. Deixe em branco pra manter ou cole uma nova pra trocar.</span>
					)}
				</label>
			)}

			{problem?.kind === "WRONG_PROVIDER" && (
				<div className="alert alert-warning" role="alert">
					<AlertCircleIcon />
					<span>
						Essa chave parece ser do <strong>{problem.origin.label}</strong>, não do {guideLabel}.{" "}
						<button type="button" className="btn-secondary btn-small" onClick={() => onMoveKey(problem.origin, apiKey)}>
							Usar no {problem.origin.label}
						</button>
					</span>
				</div>
			)}
			{problem?.kind === "TOO_SHORT" && (
				<p className="alert alert-warning" role="alert">
					<AlertCircleIcon />
					<span>A chave parece incompleta. Copie de novo usando o botão de copiar da página do provedor.</span>
				</p>
			)}

			{isGoogleViaCompatible(provider, baseUrl) && (
				<div className="alert alert-warning" role="alert">
					<AlertCircleIcon />
					<span>
						Essa é a URL do Google Gemini. Use o provedor <strong>Google Gemini</strong>: é mais simples e já
						traz os nomes certos dos modelos.{" "}
						<button type="button" className="btn-secondary btn-small" onClick={() => onMoveKey(GEMINI_ORIGIN, apiKey)}>
							Usar o Google Gemini
						</button>
					</span>
				</div>
			)}

			{provider.requiresBaseUrl && (
				<label>
					URL base
					<input
						type="url"
						value={baseUrl}
						onChange={(event) => onBaseUrlChange(event.target.value)}
						placeholder={provider.defaultBaseUrl ?? "https://api.exemplo.com/v1"}
					/>
					<span className="field-hint">
						{provider.requiresApiKey
							? "Trocar a URL exige informar a chave de novo, pra ela não ser enviada a outro servidor."
							: "Endereço onde o Ollama está rodando. O padrão funciona se ele estiver aberto neste computador."}
					</span>
				</label>
			)}

			{guide && <ApiKeyGuide key={guideLabel} guide={guide} providerLabel={guideLabel} open={!hasSavedKey} />}
		</>
	);
}
