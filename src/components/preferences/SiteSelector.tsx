import type { SearchSite } from "../../api/types";
import { SEARCH_SITE_LABELS } from "../../lib/jobLabels";
import { ALL_SEARCH_SITES } from "../../lib/preferenceForm";

const SITE_HINTS: Record<SearchSite, string> = {
	LINKEDIN: "Respeita cidade, modelo, senioridade e período.",
	GUPY: "Portal de grandes empresas. Até 12 vagas por busca.",
	PROGRAMATHOR: "Tecnologia. Busca pela tecnologia da palavra-chave.",
	INFOJOBS: "Todas as áreas, com descrição completa. Até 20 por página.",
	VAGAS: "Todas as áreas. Traz poucas vagas por busca.",
	REMOTAR: "Só remotas ou híbridas, várias áreas. Até 50 por página.",
	JOBICY: "Só remotas, em inglês, empresas do mundo todo. Palavra-chave vira tag.",
	HIMALAYAS: "Só remotas, em inglês, empresas do mundo todo. Até 20 por página.",
	GETONBOARD: "Tecnologia na América Latina, em espanhol e inglês. Até 50 por página.",
};

type SiteSelectorProps = {
	selected: SearchSite[];
	onChange: (selected: SearchSite[]) => void;
};

export function SiteSelector({ selected, onChange }: SiteSelectorProps) {
	const allSelected = selected.length === ALL_SEARCH_SITES.length;

	function toggle(site: SearchSite) {
		onChange(selected.includes(site) ? selected.filter((item) => item !== site) : [...selected, site]);
	}

	return (
		<fieldset className="site-selector">
			<legend className="sr-only">Sites da busca</legend>
			<div className="site-selector-head">
				<p className={`site-selector-count${selected.length === 0 ? " field-error" : ""}`}>
					{selected.length === 0
						? "Nenhum site ativo. Ative ao menos um para poder buscar."
						: `${selected.length} de ${ALL_SEARCH_SITES.length} sites ativos`}
				</p>
				<button
					type="button"
					className="btn-small btn-secondary"
					onClick={() => onChange(allSelected ? [] : ALL_SEARCH_SITES)}
				>
					{allSelected ? "Desativar todos" : "Ativar todos"}
				</button>
			</div>
			<div className="site-selector-list">
				{ALL_SEARCH_SITES.map((site) => (
					<label key={site} className="site-option" title={SITE_HINTS[site]}>
						<input type="checkbox" role="switch" checked={selected.includes(site)} onChange={() => toggle(site)} />
						<span className="toggle-switch" aria-hidden="true" />
						<span className="site-option-text">
							<span className="site-option-name">{SEARCH_SITE_LABELS[site]}</span>
							<span className="site-option-desc">{SITE_HINTS[site]}</span>
						</span>
					</label>
				))}
			</div>
		</fieldset>
	);
}
