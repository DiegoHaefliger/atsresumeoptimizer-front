import type { AiConnectionTestResult } from "../../api/types";
import { AlertCircleIcon, CheckCircleIcon } from "../icons";

type ConnectionTestResultProps = {
	blocker: string | null;
	result: AiConnectionTestResult | null;
	error: string | null;
};

export function ConnectionTestResult({ blocker, result, error }: ConnectionTestResultProps) {
	const failure = error ?? (result && !result.success ? result.message : null);
	if (result?.success) {
		return (
			<p className="connection-result connection-result-ok" role="status">
				<CheckCircleIcon />
				<span>Funcionou: {result.model} respondeu em {result.latencyMs} ms.</span>
			</p>
		);
	}
	if (failure) {
		return (
			<p className="connection-result connection-result-error" role="alert">
				<AlertCircleIcon />
				<span>{failure}</span>
			</p>
		);
	}
	return blocker ? <p className="field-hint connection-blocker">{blocker}</p> : null;
}
