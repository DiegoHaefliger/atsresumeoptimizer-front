export type GeneralDraft = { temperature: string; maxOutputTokens: string; timeoutSeconds: string };

type GenerationParamsProps = {
	value: GeneralDraft;
	onChange: (field: keyof GeneralDraft, value: string) => void;
};

export function GenerationParams({ value, onChange }: GenerationParamsProps) {
	return (
		<fieldset className="generation-params">
			<legend>Parâmetros de geração (valem para todos os provedores)</legend>
			<div className="form-row form-row-3">
					<label>
						Temperatura
						<input
							type="number"
							min={0}
							max={2}
							step="any"
							value={value.temperature}
							onChange={(event) => onChange("temperature", event.target.value)}
						/>
						<span className="field-hint">Mais baixa, respostas mais previsíveis. Claude 5.5 e modelos de raciocínio ignoram.</span>
					</label>
					<label>
						Máximo de tokens na resposta
						<input
							type="number"
							min={256}
							max={128000}
							step={1}
							value={value.maxOutputTokens}
							onChange={(event) => onChange("maxOutputTokens", event.target.value)}
						/>
					</label>
					<label>
						Tempo limite (segundos)
						<input
							type="number"
							min={10}
							max={600}
							value={value.timeoutSeconds}
							onChange={(event) => onChange("timeoutSeconds", event.target.value)}
						/>
						<span className="field-hint">Aumente se o provedor demorar, como no Ollama em máquinas modestas.</span>
					</label>
			</div>
		</fieldset>
	);
}
