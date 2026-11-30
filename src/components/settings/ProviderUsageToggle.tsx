type ProviderUsageToggleProps = {
	inUse: boolean;
	configured: boolean;
	position: number | null;
	queueSize: number;
	onChange: (enabled: boolean) => void;
};

function description(inUse: boolean, configured: boolean, position: number | null, queueSize: number): string {
	if (!configured) {
		return "Configure o acesso abaixo pra poder ligar.";
	}
	if (!inUse) {
		return "Desligado: o app não usa este provedor.";
	}
	return queueSize > 1
		? `Ligado: ${position}º na ordem. Se um provedor falhar, o próximo da lista assume.`
		: "Ligado: o app usa este provedor em todas as tarefas de IA.";
}

export function ProviderUsageToggle({ inUse, configured, position, queueSize, onChange }: ProviderUsageToggleProps) {
	return (
		<label className={`toggle-option provider-usage-toggle${inUse ? " provider-usage-on" : ""}`}>
			<input
				type="checkbox"
				role="switch"
				checked={inUse}
				disabled={!configured && !inUse}
				onChange={(event) => onChange(event.target.checked)}
			/>
			<span className="toggle-switch" aria-hidden="true" />
			<span className="toggle-option-text">
				<span className="toggle-option-title">Usar este provedor</span>
				<span className="toggle-option-desc">{description(inUse, configured, position, queueSize)}</span>
			</span>
		</label>
	);
}
