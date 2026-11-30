import { useState } from "react";

type ChoiceGroupProps<T extends string> = {
	legend: string;
	options: Record<T, string>;
	selected: T[];
	onChange: (selected: T[]) => void;
	collapsedLimit?: number;
};

export function ChoiceGroup<T extends string>({ legend, options, selected, onChange, collapsedLimit }: ChoiceGroupProps<T>) {
	const [expanded, setExpanded] = useState(false);
	const all = Object.keys(options) as T[];
	const collapsible = collapsedLimit !== undefined && all.length > collapsedLimit;
	const visible = collapsible && !expanded
		? all.filter((value, index) => index < collapsedLimit || selected.includes(value))
		: all;
	const hidden = all.length - visible.length;

	function toggle(value: T) {
		onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value]);
	}

	return (
		<fieldset className="choice-group">
			<legend>{legend}</legend>
			<div className="choice-group-options">
				{visible.map((value) => (
					<label key={value} className={`choice-chip${selected.includes(value) ? " choice-chip-selected" : ""}`}>
						<input type="checkbox" checked={selected.includes(value)} onChange={() => toggle(value)} />
						{options[value]}
					</label>
				))}
				{collapsible && (hidden > 0 || expanded) && (
					<button type="button" className="choice-group-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
						{expanded ? "Ver menos" : `Ver mais ${hidden}`}
					</button>
				)}
			</div>
		</fieldset>
	);
}
