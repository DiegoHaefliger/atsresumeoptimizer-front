import { useEffect, useState, type FormEvent } from "react";
import { apiGet, apiPostJson, apiPutJson, errorMessage } from "../../api/client";
import type {
	AiConnectionTestRequest,
	AiConnectionTestResult,
	AiModelList,
	AiProvider,
	AiProviderView,
	AiSettingsRequest,
	AiSettingsView,
} from "../../api/types";
import { testBlocker, type ProviderDraft } from "../../lib/aiSetup";
import type { KeyOrigin } from "../../lib/apiKeyCheck";
import { BEGINNER_PROVIDER, COMPATIBLE_PRESETS } from "../../lib/apiKeyGuides";
import { SaveBar } from "../SaveBar";
import { SettingsLayoutSkeleton } from "../Skeleton";
import { StateMessage } from "../StateMessage";
import { AlertCircleIcon } from "../icons";
import { AiQuickStart } from "./AiQuickStart";
import type { GeneralDraft } from "./GenerationParams";
import { ProviderEditor } from "./ProviderEditor";
import { ProviderList } from "./ProviderList";
import { isConfigured, providerState, type ProviderHealth } from "./providerStatus";

const LOAD_TIMEOUT_MS = 20_000;
const EMPTY_QUEUE_ERROR = "Nenhum provedor está em uso. Abra um provedor configurado e clique em Usar este provedor.";

function healthOf(list: AiModelList): ProviderHealth | undefined {
	if (list.source === "PROVIDER") {
		return { ok: true };
	}
	return list.failureKind ? { ok: false, kind: list.failureKind, message: list.message } : undefined;
}

const TEST_ONLY_FAILURES = new Set(["NO_CREDIT", "RATE_LIMIT", "INVALID_MODEL"]);

function nextHealth(current: ProviderHealth | undefined, fromList: ProviderHealth | undefined): ProviderHealth | undefined {
	if (current?.ok === false && TEST_ONLY_FAILURES.has(current.kind) && fromList?.ok) {
		return current;
	}
	return fromList ?? current;
}

function draftOf(provider: AiProviderView): ProviderDraft {
	return {
		apiKey: "",
		baseUrl: provider.baseUrl ?? provider.defaultBaseUrl ?? "",
		model: provider.model ?? "",
		heavyModel: provider.heavyModel ?? "",
	};
}

function queueOf(settings: AiSettingsView): AiProvider[] {
	return (settings.providers ?? [])
		.filter((provider) => provider.enabled && provider.provider)
		.sort((a, b) => (a.priority ?? Number.MAX_SAFE_INTEGER) - (b.priority ?? Number.MAX_SAFE_INTEGER))
		.map((provider) => provider.provider as AiProvider);
}

export function AiSettingsPanel() {
	const [settings, setSettings] = useState<AiSettingsView | null>(null);
	const [selected, setSelected] = useState<AiProvider | null>(null);
	const [queue, setQueue] = useState<AiProvider[]>([]);
	const [drafts, setDrafts] = useState<Record<string, ProviderDraft>>({});
	const [general, setGeneral] = useState<GeneralDraft | null>(null);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [dirty, setDirty] = useState(false);
	const [saved, setSaved] = useState(false);
	const [saving, setSaving] = useState(false);
	const [testing, setTesting] = useState(false);
	const [testResult, setTestResult] = useState<AiConnectionTestResult | null>(null);
	const [testError, setTestError] = useState<string | null>(null);
	const [modelList, setModelList] = useState<AiModelList | null>(null);
	const [loadingModels, setLoadingModels] = useState(false);
	const [health, setHealth] = useState<Record<string, ProviderHealth | undefined>>({});

	function apply(loaded: AiSettingsView) {
		const loadedQueue = queueOf(loaded);
		const loadedDrafts = Object.fromEntries(
			(loaded.providers ?? []).map((provider) => [provider.provider, draftOf(provider)]),
		) as Record<string, ProviderDraft>;
		const first = loadedQueue[0] ?? loaded.providers?.[0]?.provider ?? "OPENAI";
		setSettings(loaded);
		setQueue(loadedQueue);
		setDrafts(loadedDrafts);
		setGeneral({
			temperature: String(loaded.temperature ?? 0.1),
			maxOutputTokens: String(loaded.maxOutputTokens ?? 2000),
			timeoutSeconds: String(loaded.timeoutSeconds ?? 120),
		});
		setSelected(first);
		setDirty(false);
		clearTest();
		loadModels(first, loadedDrafts[first]);
		setHealth({});
		(loaded.providers ?? [])
			.filter((provider) => provider.provider !== first && (!provider.requiresApiKey || provider.apiKeySource !== "NONE"))
			.forEach((provider) => fetchModels(provider.provider as AiProvider, loadedDrafts[provider.provider as AiProvider]));
	}

	async function fetchModels(provider: AiProvider, draft: ProviderDraft | undefined): Promise<AiModelList> {
		let list: AiModelList;
		try {
			list = await apiPostJson<AiModelList>("/api/v1/ai-settings/models", {
				provider,
				apiKey: draft?.apiKey.trim() || undefined,
				baseUrl: draft?.baseUrl.trim() || undefined,
			});
		} catch (err) {
			list = {
				provider,
				source: "SUGGESTED",
				models: [],
				message: errorMessage(err, "Não deu pra listar os modelos. Mostrando os sugeridos."),
			};
		}
		setHealth((current) => ({ ...current, [provider]: nextHealth(current[provider], healthOf(list)) }));
		return list;
	}

	async function loadModels(provider: AiProvider, draft: ProviderDraft | undefined) {
		setLoadingModels(true);
		try {
			setModelList(await fetchModels(provider, draft));
		} finally {
			setLoadingModels(false);
		}
	}

	function loadSettings() {
		apiGet<AiSettingsView>("/api/v1/ai-settings", LOAD_TIMEOUT_MS)
			.then(apply)
			.catch((err) => setLoadError(errorMessage(err, "Não deu pra carregar as configurações.")));
	}

	useEffect(loadSettings, []);

	function retryLoad() {
		setLoadError(null);
		loadSettings();
	}

	function clearTest() {
		setTestResult(null);
		setTestError(null);
	}

	function markDirty() {
		setDirty(true);
		setSaved(false);
		setError(null);
		clearTest();
	}

	function updateDraft(field: keyof ProviderDraft, value: string) {
		if (!selected) {
			return;
		}
		setDrafts((current) => ({ ...current, [selected]: { ...current[selected], [field]: value } }));
		if (field === "baseUrl") {
			setHealth((current) => ({ ...current, [selected]: undefined }));
		}
		markDirty();
	}

	function updateApiKey(value: string) {
		updateDraft("apiKey", value);
		if (selected) {
			setHealth((current) => ({ ...current, [selected]: undefined }));
		}
		if (selected && value !== "" && queue.length === 0) {
			setQueue([selected]);
		}
	}

	function moveKey(origin: KeyOrigin, key: string) {
		const target = origin.provider;
		const baseUrl = COMPATIBLE_PRESETS.find((preset) => preset.id === origin.presetId)?.baseUrl;
		const nextDrafts = {
			...drafts,
			...(selected ? { [selected]: { ...drafts[selected], apiKey: "" } } : {}),
			[target]: { ...drafts[target], apiKey: key, ...(baseUrl ? { baseUrl } : {}) },
		};
		setDrafts(nextDrafts);
		const source = settings?.providers?.find((provider) => provider.provider === selected);
		const sourceUsable =
			source !== undefined &&
			isConfigured(source, "", nextDrafts[source.provider as AiProvider].baseUrl, nextDrafts[source.provider as AiProvider].model);
		setQueue((current) => {
			const kept = sourceUsable ? current : current.filter((item) => item !== selected);
			return kept.includes(target) || key === "" ? kept : [...kept, target];
		});
		setSelected(target);
		markDirty();
		loadModels(target, nextDrafts[target]);
	}

	function updateGeneral(field: keyof GeneralDraft, value: string) {
		setGeneral((current) => (current ? { ...current, [field]: value } : current));
		markDirty();
	}

	function selectProvider(provider: AiProvider) {
		setSelected(provider);
		setError(null);
		clearTest();
		loadModels(provider, drafts[provider]);
	}

	function toggleProvider(provider: AiProvider, enabled: boolean) {
		setQueue((current) =>
			enabled ? (current.includes(provider) ? current : [...current, provider]) : current.filter((item) => item !== provider),
		);
		setDirty(true);
		setSaved(false);
	}

	function moveProvider(provider: AiProvider, offset: -1 | 1) {
		setQueue((current) => {
			const index = current.indexOf(provider);
			const target = index + offset;
			if (index < 0 || target < 0 || target >= current.length) {
				return current;
			}
			const next = [...current];
			[next[index], next[target]] = [next[target], next[index]];
			return next;
		});
		markDirty();
	}

	function settingsRequest(providers: AiProviderView[], parameters: GeneralDraft): AiSettingsRequest {
		const others = providers
			.map((provider) => provider.provider as AiProvider)
			.filter((provider) => !queue.includes(provider));
		return {
			temperature: Number(parameters.temperature),
			maxOutputTokens: Number(parameters.maxOutputTokens),
			timeoutSeconds: Number(parameters.timeoutSeconds),
			providers: [...queue, ...others].map((provider) => {
				const draft = drafts[provider];
				return {
					provider,
					enabled: queue.includes(provider),
					apiKey: draft.apiKey.trim() || undefined,
					baseUrl: draft.baseUrl.trim() || undefined,
					model: draft.model.trim() || undefined,
					heavyModel: draft.heavyModel.trim() || undefined,
				};
			}),
		};
	}

	function testRequest(provider: AiProvider, parameters: GeneralDraft): AiConnectionTestRequest {
		const draft = drafts[provider];
		return {
			provider,
			apiKey: draft.apiKey.trim() || undefined,
			baseUrl: draft.baseUrl.trim() || undefined,
			model: draft.model.trim(),
			heavyModel: draft.heavyModel.trim() || undefined,
			temperature: Number(parameters.temperature),
			maxOutputTokens: Number(parameters.maxOutputTokens),
			timeoutSeconds: Number(parameters.timeoutSeconds),
		};
	}

	async function handleSubmit(event: FormEvent) {
		event.preventDefault();
		if (!settings || !general) {
			return;
		}
		if (queue.length === 0) {
			setError(EMPTY_QUEUE_ERROR);
			return;
		}
		setError(null);
		setSaving(true);
		try {
			apply(await apiPutJson<AiSettingsView>("/api/v1/ai-settings", settingsRequest(settings.providers ?? [], general)));
			setSaved(true);
		} catch (err) {
			setError(errorMessage(err, "Não deu pra salvar. Tenta de novo."));
		} finally {
			setSaving(false);
		}
	}

	async function handleTest() {
		if (!selected || !general) {
			return;
		}
		clearTest();
		setTesting(true);
		try {
			const result = await apiPostJson<AiConnectionTestResult>("/api/v1/ai-settings/test", testRequest(selected, general));
			setTestResult(result);
			setHealth((current) => ({
				...current,
				[selected]: result.success ? { ok: true } : { ok: false, kind: result.failureKind ?? "UNKNOWN", message: result.message },
			}));
			if (result.success && !queue.includes(selected)) {
				setQueue((current) => [...current, selected]);
				setDirty(true);
			}
		} catch (err) {
			setTestError(errorMessage(err, "Não deu pra testar a conexão. Tenta de novo."));
		} finally {
			setTesting(false);
		}
	}

	if (loadError) {
		return <StateMessage variant="error" layout="page" message={loadError} action={{ label: "Tentar de novo", onClick: retryLoad }} />;
	}

	const providers = settings?.providers ?? [];
	const current = providers.find((provider) => provider.provider === selected);
	const draft = selected ? drafts[selected] : undefined;
	const showQuickStart =
		selected !== BEGINNER_PROVIDER &&
		!queue.includes("OLLAMA") &&
		!providers.some((provider) => provider.requiresApiKey && provider.apiKeySource !== "NONE");
	const stateOf = (provider: AiProviderView) => {
		const id = provider.provider as AiProvider;
		return providerState(provider, {
			typedApiKey: drafts[id]?.apiKey ?? "",
			baseUrl: drafts[id]?.baseUrl ?? "",
			model: drafts[id]?.model ?? "",
			inQueue: queue.includes(id),
			health: health[id],
		});
	};
	const draftModels = Object.fromEntries(Object.entries(drafts).map(([provider, item]) => [provider, item.model]));
	const availableModels =
		modelList?.provider === selected && (modelList.models ?? []).length > 0
			? (modelList.models ?? [])
			: (current?.suggestedModels ?? []);

	return (
		<>
			<p className="page-subtitle settings-intro">
				Escolha um provedor na lista, cole a chave, teste e salve. Com mais de um em uso, o app passa pro próximo quando
				um falha. As chaves ficam criptografadas no seu computador e nunca voltam pra tela.
			</p>

			{!settings || !current || !draft || !general || !selected ? (
				<SettingsLayoutSkeleton label="Carregando configurações..." asideHeight={280} />
			) : (
				<form onSubmit={handleSubmit} className="ai-setup">
					{!settings.encryptionAvailable && (
						<p className="alert alert-error" role="alert">
							<AlertCircleIcon />
							<span>
								Defina <code>AI_SETTINGS_SECRET</code> no backend pra poder salvar chaves de API aqui.
							</span>
						</p>
					)}
					{showQuickStart && <AiQuickStart onStart={() => selectProvider(BEGINNER_PROVIDER)} />}

					<div className="ai-setup-layout">
						<ProviderList
							providers={providers}
							queue={queue}
							selected={selected}
							models={draftModels}
							stateOf={stateOf}
							healthOf={(provider) => health[provider.provider as AiProvider]}
							onSelect={selectProvider}
							onMove={moveProvider}
						/>
						<ProviderEditor
							provider={current}
							draft={draft}
							general={general}
							models={availableModels}
							modelList={modelList?.provider === selected ? modelList : null}
							loadingModels={loadingModels}
							state={stateOf(current)}
							health={health[selected]}
							position={queue.includes(selected) ? queue.indexOf(selected) + 1 : null}
							queueSize={queue.length}
							testBlocker={testBlocker(current, draft)}
							testing={testing}
							testResult={testResult}
							testError={testError}
							onDraftChange={updateDraft}
							onApiKeyChange={updateApiKey}
							onMoveKey={moveKey}
							onReloadModels={() => loadModels(selected, draft)}
							onTest={handleTest}
							onUse={(enabled) => toggleProvider(selected, enabled)}
							onGeneralChange={updateGeneral}
						/>
					</div>

					<SaveBar
						label="Salvar configurações de IA"
						saveText="Salvar configurações"
						savedText="Configurações salvas."
						dirty={dirty}
						saving={saving}
						saved={saved}
						error={error}
						onDiscard={() => apply(settings)}
					/>
				</form>
			)}
		</>
	);
}
