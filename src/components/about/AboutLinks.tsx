import type { ComponentType, SVGProps } from "react";
import {
	ClipboardCheckIcon,
	CopyIcon,
	DownloadIcon,
	ExternalLinkIcon,
	GitHubIcon,
	LinkedInIcon,
	MailIcon,
	TagIcon,
} from "../icons";
import { PROJECT_LINKS } from "../../lib/projectLinks";
import { useCopyFeedback } from "../../lib/useCopyFeedback";

type AboutIcon = ComponentType<SVGProps<SVGSVGElement>>;

type AboutLink = { title: string; description: string; Icon: AboutIcon } & ({ href: string } | { copyText: string });

type AboutLinkGroup = {
	id: string;
	title: string;
	subtitle: string;
	links: AboutLink[];
};

const LINK_GROUPS: AboutLinkGroup[] = [
	{
		id: "project",
		title: "Projeto",
		subtitle: "Código-fonte e versões publicadas.",
		links: [
			{
				title: "Repositório",
				description: "Código-fonte e documentação do projeto.",
				href: PROJECT_LINKS.repository,
				Icon: TagIcon,
			},
			{
				title: "Versões",
				description: "Baixe instaladores e veja o histórico de releases.",
				href: PROJECT_LINKS.releases,
				Icon: DownloadIcon,
			},
		],
	},
	{
		id: "author",
		title: "Autor",
		subtitle: "Diego Haefliger",
		links: [
			{ title: "GitHub", description: "Outros projetos e contribuições.", href: PROJECT_LINKS.github, Icon: GitHubIcon },
			{ title: "LinkedIn", description: "Contato profissional.", href: PROJECT_LINKS.linkedin, Icon: LinkedInIcon },
			{ title: "E-mail", description: PROJECT_LINKS.email, copyText: PROJECT_LINKS.email, Icon: MailIcon },
		],
	},
];

function CardBody({ title, description, Icon, children }: { title: string; description: string; Icon: AboutIcon; children: React.ReactNode }) {
	return (
		<>
			<span className="about-card-icon">
				<Icon />
			</span>
			<span className="about-card-text">
				<strong>{title}</strong>
				<span>{description}</span>
			</span>
			{children}
		</>
	);
}

function CopyCard({ title, description, Icon, copyText }: { title: string; description: string; Icon: AboutIcon; copyText: string }) {
	const { copied, copy } = useCopyFeedback();

	return (
		<button type="button" className="about-card panel" onClick={() => copy(copyText).catch(() => undefined)} title="Copiar e-mail">
			<CardBody title={title} description={copied ? "E-mail copiado" : description} Icon={Icon}>
				{copied ? <ClipboardCheckIcon className="about-card-arrow about-card-copied" /> : <CopyIcon className="about-card-arrow" />}
				<span className="sr-only" role="status">
					{copied ? "E-mail copiado" : "Clique para copiar o e-mail"}
				</span>
			</CardBody>
		</button>
	);
}

export function AboutLinks() {
	return (
		<div className="about-links-page">
			{LINK_GROUPS.map((group) => (
				<section key={group.id} className="about-link-group" aria-labelledby={`about-links-${group.id}`}>
					<header className="about-link-group-header">
						<h2 id={`about-links-${group.id}`}>{group.title}</h2>
						<p>{group.subtitle}</p>
					</header>
					<ul className="about-links">
						{group.links.map((link) => (
							<li key={"href" in link ? link.href : link.copyText}>
								{"href" in link ? (
									<a className="about-card panel" href={link.href} target="_blank" rel="noreferrer">
										<CardBody title={link.title} description={link.description} Icon={link.Icon}>
											<ExternalLinkIcon className="about-card-arrow" />
											<span className="sr-only">(abre em nova aba)</span>
										</CardBody>
									</a>
								) : (
									<CopyCard title={link.title} description={link.description} Icon={link.Icon} copyText={link.copyText} />
								)}
							</li>
						))}
					</ul>
				</section>
			))}
		</div>
	);
}
