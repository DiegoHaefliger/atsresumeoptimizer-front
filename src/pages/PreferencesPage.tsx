import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { apiGet, apiPutJson, errorMessage } from "../api/client";
import type { JobPreferenceResponse } from "../api/types";
import { ProfileSection } from "../components/preferences/ProfileSection";
import { ScoreSection } from "../components/preferences/ScoreSection";
import { SearchSection } from "../components/preferences/SearchSection";
import { SaveBar } from "../components/SaveBar";
import { SettingsLayoutSkeleton } from "../components/Skeleton";
import { StateMessage } from "../components/StateMessage";
import {
	addBenefit,
	isSameForm,
	searchMaxResultsValue,
	sectionAnchor,
	sectionFromParam,
	toForm,
	toRequest,
	type PreferenceForm,
	type PreferenceSection,
} from "../lib/preferenceForm";
import { isCronShaped } from "../lib/searchSchedule";
import { useUnsavedWarning } from "../lib/useUnsavedWarning";

function goToSection(section: PreferenceSection) {
	document.getElementById(sectionAnchor(section))?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function PreferencesPage() {
	const [form, setForm] = useState<PreferenceForm | null>(null);
	const [stored, setStored] = useState<PreferenceForm | null>(null);
	const [params] = useSearchParams();
	const requested = useRef(sectionFromParam(params.get("section")));
	const [loadError, setLoadError] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [saved, setSaved] = useState(false);
	const [saving, setSaving] = useState(false);
	const dirty = form !== null && stored !== null && !isSameForm(form, stored);

	useUnsavedWarning(dirty);

	useEffect(() => {
		if (form && requested.current) {
			goToSection(requested.current);
			requested.current = null;
		}
	}, [form]);

	useEffect(() => {
		apiGet<JobPreferenceResponse>("/api/v1/job-preference")
			.then((preference) => {
				const loaded = toForm(preference);
				setForm(loaded);
				setStored(loaded);
			})
			.catch((err) => setLoadError(errorMessage(err, "Não deu pra carregar suas preferências.")));
	}, []);

	function update<K extends keyof PreferenceForm>(field: K, value: PreferenceForm[K]) {
		setForm((current) => (current ? { ...current, [field]: value } : current));
		setSaved(false);
	}

	function handleAddBenefit(value: string) {
		setForm((current) => (current ? addBenefit(current, value) : current));
		setSaved(false);
	}

	function handleDiscard() {
		setForm(stored);
		setError(null);
	}

	async function handleSubmit(event: FormEvent) {
		event.preventDefault();
		if (!form) {
			return;
		}
		if (searchMaxResultsValue(form) === null) {
			setError("Informe um máximo de vagas por busca entre 1 e 100.");
			goToSection("search");
			return;
		}
		if (!isCronShaped(form.searchCron)) {
			setError("O agendamento precisa ter 6 campos: segundo minuto hora dia mês dia-da-semana.");
			goToSection("search");
			return;
		}
		setError(null);
		setSaving(true);
		try {
			const response = await apiPutJson<JobPreferenceResponse>("/api/v1/job-preference", toRequest(form));
			const next = toForm(response);
			setForm(next);
			setStored(next);
			setSaved(true);
		} catch (err) {
			setError(errorMessage(err, "Não deu pra salvar. Tenta de novo."));
		} finally {
			setSaving(false);
		}
	}

	if (loadError) {
		return (
			<div className="page">
				<StateMessage variant="error" layout="page" message={loadError} action={{ label: "Voltar", to: "/jobs" }} />
			</div>
		);
	}

	return (
		<div className="page">
			<header className="page-header">
				<div>
					<span className="eyebrow">Preferências</span>
					<h1>O que você espera de uma vaga</h1>
					<p className="page-subtitle">
						Funciona em duas etapas: o app busca vagas nos sites com o que você procura e depois dá a cada uma
						uma nota de aderência. As que alcançam a nota mínima aparecem em Sugeridas. Preencha só o que
						importa: o que ficar em branco não conta.
					</p>
				</div>
			</header>

			{!form ? (
				<SettingsLayoutSkeleton label="Carregando preferências..." />
			) : (
				<form onSubmit={handleSubmit} className="pref-form">
					<div className="settings-main">
						<ProfileSection form={form} onChange={update} />
						<ScoreSection form={form} onChange={update} onAddBenefit={handleAddBenefit} />
						<SearchSection form={form} onChange={update} onGoToProfile={() => goToSection("profile")} />
						<SaveBar
							label="Salvar preferências"
							saveText="Salvar preferências"
							savedText="Preferências salvas."
							dirty={dirty} saving={saving} saved={saved}
							error={error}
							onDiscard={handleDiscard}
						/>
					</div>

				</form>
			)}
		</div>
	);
}
