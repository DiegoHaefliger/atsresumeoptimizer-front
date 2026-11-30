import { BENEFIT_OPTIONS } from "../../lib/jobLabels";
import type { PreferenceForm } from "../../lib/preferenceForm";
import { AddOptionField } from "../AddOptionField";
import { ChoiceGroup } from "../ChoiceGroup";
import { TagInput } from "../TagInput";
import { PreferenceGroup, PreferencePanel } from "./PreferencePanel";
import type { SectionProps } from "./sectionProps";

const BENEFIT_CHOICES = toChoices(BENEFIT_OPTIONS);
const ADHERENCE_STEP = 5;
const ADHERENCE_MAX = 100;
const BENEFITS_SHOWN = 12;

function toChoices(options: readonly string[]): Record<string, string> {
	return Object.fromEntries(options.map((option) => [option, option]));
}

type ScoreSectionProps = SectionProps<PreferenceForm> & { onAddBenefit: (value: string) => void };

export function ScoreSection({ form, onChange, onAddBenefit }: ScoreSectionProps) {
	return (
		<PreferencePanel section="score" step={2}>
			<PreferenceGroup
				title="Nota mínima"
				hint="Cada vaga recebe uma nota de 0 a 100% conforme atende o que você preencheu nas seções 1 e 2; campo em branco não entra na conta. Com essa nota ou mais, a vaga vai pra Sugeridas; abaixo, pra Abaixo da aderência. Vaga sem informação suficiente é descartada."
			>
				<label className="pref-range">
					<span className="pref-range-head">
						Aderência mínima
						<output className="pref-range-value">{form.searchMinAdherence}%</output>
					</span>
					<input
						type="range"
						min={0}
						max={ADHERENCE_MAX}
						step={ADHERENCE_STEP}
						value={form.searchMinAdherence}
						onChange={(event) => onChange("searchMinAdherence", Number(event.target.value))}
					/>
				</label>
			</PreferenceGroup>

			<PreferenceGroup
				title="Remuneração"
				hint="Só conta na nota. Valor mensal bruto: pagar o desejado atende; entre o mínimo e o desejado, atende em parte; abaixo do mínimo, perde ponto."
			>
				<div className="form-row">
					<label>
						Mínimo (R$)
						<input
							type="number"
							inputMode="numeric"
							min={0}
							step={100}
							value={form.minSalary}
							onChange={(event) => onChange("minSalary", event.target.value)}
							placeholder="Ex.: 8000"
						/>
					</label>
					<label>
						Desejado (R$)
						<input
							type="number"
							inputMode="numeric"
							min={0}
							step={100}
							value={form.desiredSalary}
							onChange={(event) => onChange("desiredSalary", event.target.value)}
							placeholder="Ex.: 10000"
						/>
					</label>
				</div>
			</PreferenceGroup>

			<PreferenceGroup title="Benefícios" hint="Só conta na nota. Procuramos cada benefício marcado na lista de benefícios e no texto da vaga.">
				<ChoiceGroup
					legend="Benefícios que você quer"
					options={{ ...BENEFIT_CHOICES, ...toChoices(form.customBenefits) }}
					selected={form.benefits}
					onChange={(value) => onChange("benefits", value)}
					collapsedLimit={BENEFITS_SHOWN}
				/>
				<AddOptionField label="Adicionar outro benefício" placeholder="Ex.: auxílio academia" onAdd={onAddBenefit} />
			</PreferenceGroup>

			<PreferenceGroup title="Empresas" hint="Só conta na nota. Empresa preferida soma ponto; empresa a evitar tira.">
				<div className="form-row">
					<TagInput
						label="Preferidas"
						placeholder="Ex.: Nubank, Itaú"
						values={form.preferredCompanies}
						onChange={(values) => onChange("preferredCompanies", values)}
					/>
					<TagInput
						label="A evitar"
						placeholder="Ex.: Acme"
						values={form.avoidedCompanies}
						onChange={(values) => onChange("avoidedCompanies", values)}
					/>
				</div>
			</PreferenceGroup>
		</PreferencePanel>
	);
}
