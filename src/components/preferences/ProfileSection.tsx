import { CONTRACT_TYPE_LABELS, SENIORITY_OPTIONS, WORK_MODEL_LABELS } from "../../lib/jobLabels";
import type { PreferenceForm } from "../../lib/preferenceForm";
import { ChoiceGroup } from "../ChoiceGroup";
import { TagInput } from "../TagInput";
import { PreferenceGroup, PreferencePanel } from "./PreferencePanel";
import type { SectionProps } from "./sectionProps";

const SENIORITY_CHOICES = Object.fromEntries(SENIORITY_OPTIONS.map((option) => [option, option]));

export function ProfileSection({ form, onChange }: SectionProps<PreferenceForm>) {
	return (
		<PreferencePanel section="profile" step={1}>
			<PreferenceGroup
				title="Cargo"
				hint="Os termos que o app pesquisa nos sites. Na nota, cargo no título da vaga atende; citado só na descrição, atende em parte. Vaga que cita uma palavra a excluir perde ponto. Sem ao menos um cargo ou palavra-chave, a busca não roda."
			>
				<TagInput
					label="Cargos e palavras-chave"
					placeholder="Ex.: Desenvolvedor Java, Spring Boot"
					values={form.searchKeywords}
					onChange={(values) => onChange("searchKeywords", values)}
				/>
				<TagInput
					label="Palavras a excluir"
					placeholder="Ex.: estágio, jovem aprendiz"
					values={form.searchExcludedKeywords}
					onChange={(values) => onChange("searchExcludedKeywords", values)}
				/>
				<ChoiceGroup
					legend="Senioridade"
					options={SENIORITY_CHOICES}
					selected={form.seniorities}
					onChange={(value) => onChange("seniorities", value)}
				/>
			</PreferenceGroup>

			<PreferenceGroup title="Formato" hint="Filtra a busca e conta na nota. Pode marcar mais de uma opção; nada marcado aceita qualquer uma.">
				<ChoiceGroup
					legend="Modelo de trabalho"
					options={WORK_MODEL_LABELS}
					selected={form.workModels}
					onChange={(value) => onChange("workModels", value)}
				/>
				<ChoiceGroup
					legend="Tipo de contrato"
					options={CONTRACT_TYPE_LABELS}
					selected={form.contractTypes}
					onChange={(value) => onChange("contractTypes", value)}
				/>
			</PreferenceGroup>

			<PreferenceGroup title="Local" hint="Filtra a busca e conta na nota, só pra vagas híbridas ou presenciais. Vaga remota não depende de cidade.">
				<TagInput
					label="Cidades aceitas"
					placeholder="Ex.: Curitiba, São Paulo"
					values={form.locations}
					onChange={(values) => onChange("locations", values)}
				/>
			</PreferenceGroup>
		</PreferencePanel>
	);
}
