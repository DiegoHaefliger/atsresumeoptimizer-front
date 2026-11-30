import { useState } from "react";
import type { PostedWithin } from "../../api/types";
import { POSTED_WITHIN_LABELS } from "../../lib/jobLabels";
import { clampMaxResults, MAX_RESULTS_LIMIT, searchMaxResultsValue, type PreferenceForm } from "../../lib/preferenceForm";
import { CUSTOM_SCHEDULE, isCronShaped, presetFor, SCHEDULE_PRESETS } from "../../lib/searchSchedule";
import { PreferenceGroup, PreferencePanel } from "./PreferencePanel";
import { SiteSelector } from "./SiteSelector";
import type { SectionProps } from "./sectionProps";

type SearchSectionProps = SectionProps<PreferenceForm> & { onGoToProfile: () => void };

export function SearchSection({ form, onChange, onGoToProfile }: SearchSectionProps) {
	const hasKeywords = form.searchKeywords.length > 0;
	const limitInvalid = searchMaxResultsValue(form) === null;
	const [custom, setCustom] = useState(() => presetFor(form.searchCron) === CUSTOM_SCHEDULE);
	const selectValue = custom || presetFor(form.searchCron) === CUSTOM_SCHEDULE ? CUSTOM_SCHEDULE : form.searchCron;

	function selectSchedule(value: string) {
		setCustom(value === CUSTOM_SCHEDULE);
		if (value !== CUSTOM_SCHEDULE) {
			onChange("searchCron", value);
		}
	}

	return (
		<PreferencePanel section="search" step={3}>
			{!hasKeywords && (
				<div className="pref-callout" role="note">
					<p>A busca precisa de ao menos um cargo ou palavra-chave.</p>
					<button type="button" className="btn-small btn-secondary" onClick={onGoToProfile}>
						Informar cargo
					</button>
				</div>
			)}

			<PreferenceGroup title="Quando">
				<label className="toggle-option">
					<input
						type="checkbox"
						role="switch"
						checked={form.searchEnabled && hasKeywords}
						disabled={!hasKeywords}
						onChange={(event) => onChange("searchEnabled", event.target.checked)}
					/>
					<span className="toggle-switch" aria-hidden="true" />
					<span className="toggle-option-text">
						<span className="toggle-option-title">Buscar vagas automaticamente</span>
						<span className="toggle-option-desc">
							Roda sozinha no horário escolhido enquanto o app estiver aberto. Desligada, você ainda busca na hora
							pela tela de Vagas.
						</span>
					</span>
				</label>
				<label>
					Frequência
					<select value={selectValue} onChange={(event) => selectSchedule(event.target.value)}>
						{SCHEDULE_PRESETS.map((preset) => (
							<option key={preset.cron} value={preset.cron}>
								{preset.label}
							</option>
						))}
						<option value={CUSTOM_SCHEDULE}>Personalizado (cron)</option>
					</select>
				</label>
				{selectValue === CUSTOM_SCHEDULE && (
					<label>
						Expressão cron
						<input
							value={form.searchCron}
							placeholder="0 0 8,20 * * *"
							spellCheck={false}
							onChange={(event) => onChange("searchCron", event.target.value)}
						/>
						{!isCronShaped(form.searchCron) && (
							<span className="field-error">Use 6 campos: segundo minuto hora dia mês dia-da-semana.</span>
						)}
						<span className="field-hint">
							Exemplo: <code>0 30 7 * * MON-FRI</code> roda às 7h30 nos dias úteis. O intervalo entre buscas
							automáticas não pode ser menor que 1 hora.
						</span>
					</label>
				)}
			</PreferenceGroup>

			<PreferenceGroup title="Quantas e de quando" hint="Vale pra busca automática e pra busca feita na tela de Vagas.">
				<div className="form-row">
					<label>
						Publicadas em
						<select
							value={form.searchPostedWithin}
							onChange={(event) => onChange("searchPostedWithin", event.target.value as PostedWithin)}
						>
							{(Object.keys(POSTED_WITHIN_LABELS) as PostedWithin[]).map((value) => (
								<option key={value} value={value}>
									{POSTED_WITHIN_LABELS[value]}
								</option>
							))}
						</select>
					</label>
					<label>
						Máximo de vagas por busca
						<input
							type="number"
							inputMode="numeric"
							min={1}
							max={MAX_RESULTS_LIMIT}
							value={form.searchMaxResults}
							aria-invalid={limitInvalid}
							onChange={(event) => onChange("searchMaxResults", clampMaxResults(event.target.value))}
						/>
						{limitInvalid && <span className="field-error">Informe um número de 1 a {MAX_RESULTS_LIMIT}.</span>}
					</label>
				</div>
			</PreferenceGroup>

			<PreferenceGroup title="Onde" hint="Só fontes públicas, sem login, respeitando o limite de requisições de cada site.">
				<SiteSelector selected={form.searchSites} onChange={(value) => onChange("searchSites", value)} />
			</PreferenceGroup>
		</PreferencePanel>
	);
}
