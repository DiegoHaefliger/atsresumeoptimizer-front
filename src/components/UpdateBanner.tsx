import { useEffect, useState } from "react";
import { useAppVersion } from "../lib/useAppVersion";
import { DownloadIcon } from "./icons";

export const UPDATE_REMINDER_MS = 6 * 60 * 60 * 1000;

export function UpdateBanner() {
	const version = useAppVersion();
	const [dismissed, setDismissed] = useState<string | null>(null);

	useEffect(() => {
		if (dismissed === null) {
			return;
		}
		const timer = setTimeout(() => setDismissed(null), UPDATE_REMINDER_MS);
		return () => clearTimeout(timer);
	}, [dismissed]);

	if (!version?.updateAvailable || !version.latest || !version.releaseUrl || version.latest === dismissed) {
		return null;
	}

	return (
		<div className="update-banner" role="status">
			<DownloadIcon className="update-banner-icon" />
			<p className="update-banner-text">
				<strong>Versão {version.latest} disponível.</strong> Você está usando a {version.current}.
			</p>
			<div className="update-banner-actions">
				<a className="update-banner-download" href={version.releaseUrl} target="_blank" rel="noreferrer">
					Baixar
				</a>
				<button type="button" className="btn-secondary btn-small" onClick={() => setDismissed(version.latest ?? null)}>
					Agora não
				</button>
			</div>
		</div>
	);
}
