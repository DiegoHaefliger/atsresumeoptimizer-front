import type { ReactNode } from "react";
import { PREFERENCE_SECTIONS, sectionAnchor, type PreferenceSection } from "../../lib/preferenceForm";

type PreferencePanelProps = {
	section: PreferenceSection;
	step: number;
	children: ReactNode;
};

export function PreferencePanel({ section, step, children }: PreferencePanelProps) {
	const { title, description } = PREFERENCE_SECTIONS[section];
	const headingId = `${sectionAnchor(section)}-title`;
	return (
		<section id={sectionAnchor(section)} className="panel pref-panel" aria-labelledby={headingId}>
			<div className="panel-header pref-panel-header">
				<span className="pref-step" aria-hidden="true">
					{step}
				</span>
				<div>
					<h2 id={headingId}>{title}</h2>
					<p>{description}</p>
				</div>
			</div>
			<div className="panel-body">{children}</div>
		</section>
	);
}

type PreferenceGroupProps = {
	title: string;
	hint?: string;
	children: ReactNode;
};

export function PreferenceGroup({ title, hint, children }: PreferenceGroupProps) {
	return (
		<div className="pref-group">
			<div className="pref-group-head">
				<h3>{title}</h3>
				{hint && <p>{hint}</p>}
			</div>
			{children}
		</div>
	);
}
