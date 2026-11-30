import type { AiConnectionTestResult, AiModelList, AiProvider, AiProviderView } from "../../api/types";
import type { ProviderDraft } from "../../lib/aiSetup";
import type { KeyOrigin } from "../../lib/apiKeyCheck";
import { Badge } from "../Badge";
import { AlertCircleIcon } from "../icons";
import { ModelPicker } from "../ModelPicker";
import { Skeleton } from "../Skeleton";
import { ConnectionTest } from "./ConnectionTest";
import { ConnectionTestResult } from "./ConnectionTestResult";
import { GenerationParams, type GeneralDraft } from "./GenerationParams";
import { ProviderKeyFields } from "./ProviderKeyFields";
import { ProviderLogo } from "./ProviderLogo";
import { ProviderUsageToggle } from "./ProviderUsageToggle";
import { stateBadge, type ProviderState } from "./providerStatus";

type ProviderEditorProps = {
	provider: AiProviderView;
	draft: ProviderDraft;
	general: GeneralDraft;
	models: string[];
	modelList: AiModelList | null;
	loadingModels: boolean;
	state: ProviderState;
	position: number | null;
	queueSize: number;
	testBlocker: string | null;
	testing: boolean;
	testResult: AiConnectionTestResult | null;
	testError: string | null;
	onDraftChange: (field: keyof ProviderDraft, value: string) => void;
	onApiKeyChange: (value: string) => void;
	onMoveKey: (origin: KeyOrigin, key: string) => void;
	onReloadModels: () => void;
	onTest: () => void;
	onUse: (enabled: boolean) => void;
	onGeneralChange: (field: keyof GeneralDraft, value: string) => void;
};

function noResponseHint(provider: AiProviderView, baseUrl: string): string {
	if (!provider.requiresApiKey) {
		return `O Ollama não respondeu em ${baseUrl}. Abra o Ollama neste computador e clique em Atualizar lista.`;
	}
	return "O provedor não respondeu com a chave salva. Confira se a chave ainda vale e clique em Atualizar lista.";
}

function modelStatus(models: string[], modelList: AiModelList | null): string {
	if (modelList?.source === "PROVIDER") {
		return `${models.length} modelos disponíveis na sua conta.`;
	}
	return modelList?.message ?? "Lista sugerida. Cole a chave pra ver os modelos da sua conta.";
}

export function ProviderEditor(props: ProviderEditorProps) {
	const { provider, draft, models, modelList, loadingModels, state, position, queueSize } = props;
	const badge = stateBadge(state, position, queueSize > 1);
	const configured = state !== "DISABLED";

	return (
		<section className="panel provider-editor" aria-label={`Configurar ${provider.label}`}>
			<div className="panel-header provider-editor-header">
				<span className="provider-editor-logo" aria-hidden="true">
					<ProviderLogo provider={provider.provider as AiProvider} />
				</span>
				<h2>{provider.label}</h2>
				<Badge tone={badge.tone}>{badge.label}</Badge>
			</div>
			<div className="panel-body">
				{state === "NO_RESPONSE" && !props.testResult && !props.testError && (
					<p className="alert alert-error" role="alert">
						<AlertCircleIcon />
						<span>{noResponseHint(provider, draft.baseUrl)}</span>
					</p>
				)}
				<ProviderUsageToggle
					inUse={position !== null}
					configured={configured}
					position={position}
					queueSize={queueSize}
					onChange={props.onUse}
				/>

				<ProviderKeyFields
					provider={provider}
					apiKey={draft.apiKey}
					baseUrl={draft.baseUrl}
					onApiKeyChange={props.onApiKeyChange}
					onBaseUrlChange={(value) => props.onDraftChange("baseUrl", value)}
					onMoveKey={props.onMoveKey}
				/>

				<div className="provider-editor-model">
					<div className="model-test-row">
						{loadingModels ? (
							<div role="status" aria-busy="true">
								<span className="sr-only">Buscando modelos...</span>
								<Skeleton width="100%" height={64} radius="var(--radius-md)" />
							</div>
						) : (
							<ModelPicker
								key={`${provider.provider}-model`}
								label="Modelo"
								models={models}
								value={draft.model}
								onChange={(value) => props.onDraftChange("model", value)}
							/>
						)}
						<ConnectionTest blocker={props.testBlocker} testing={props.testing} onTest={props.onTest} />
					</div>
					<span className="model-list-status">
						<span>{loadingModels ? "Buscando os modelos da sua conta..." : modelStatus(models, modelList)}</span>
						<button type="button" className="link" onClick={props.onReloadModels} disabled={loadingModels}>
							Atualizar lista
						</button>
					</span>
					<ConnectionTestResult blocker={props.testBlocker} result={props.testResult} error={props.testError} />
				</div>

				<details className="provider-advanced">
					<summary>Opções avançadas</summary>
					<ModelPicker
						key={`${provider.provider}-heavy`}
						label="Modelo para tarefas pesadas"
						hint="Usado na reescrita do currículo. Pode deixar igual ao modelo principal."
						models={models}
						value={draft.heavyModel}
						onChange={(value) => props.onDraftChange("heavyModel", value)}
						emptyLabel="Igual ao modelo principal"
					/>
					<GenerationParams value={props.general} onChange={props.onGeneralChange} />
				</details>
			</div>
		</section>
	);
}
