import { BusyLabel } from "../BusyLabel";

type ConnectionTestProps = {
	blocker: string | null;
	testing: boolean;
	onTest: () => void;
};

export function ConnectionTest({ blocker, testing, onTest }: ConnectionTestProps) {
	return (
		<button
			type="button"
			className="btn-secondary connection-test-button"
			onClick={onTest}
			disabled={testing || blocker !== null}
			aria-busy={testing}
			title={blocker ?? undefined}
		>
			<BusyLabel busy={testing} busyText="Testando...">Testar conexão</BusyLabel>
		</button>
	);
}
