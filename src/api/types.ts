import type { components } from "./generated/schema";

export type AnalysisCreatedResponse = components["schemas"]["AnalysisCreatedResponse"];
export type RecentJobView = components["schemas"]["RecentJobView"];
export type JobCreatedResponse = components["schemas"]["JobCreatedResponse"];

export type AnalysisReportView = components["schemas"]["AnalysisReportView"];
export type AnalysisHeaderView = components["schemas"]["AnalysisHeaderView"];
export type ScoreSummaryView = components["schemas"]["ScoreSummaryView"];
export type KeywordsPanelView = components["schemas"]["KeywordsPanelView"];
export type FindingsListView = components["schemas"]["FindingsListView"];
export type DimensionView = components["schemas"]["DimensionView"];
export type FindingView = components["schemas"]["FindingView"];
export type AnalysisAtsView = components["schemas"]["AnalysisAtsView"];

export type ChatConversationSummary = components["schemas"]["ConversationSummaryResponse"];
export type ChatConversationDetail = components["schemas"]["ConversationDetailResponse"];
export type ChatMessageResponse = components["schemas"]["MessageResponse"];
export type ChatAttachmentResponse = components["schemas"]["AttachmentResponse"];

export type ResumeTemplate = "CLASSIC" | "MODERN_BLUE";

export type RewriteResultView = components["schemas"]["RewriteResultView"];
export type DocumentDownloadsView = components["schemas"]["DocumentDownloadsView"];
export type BulletsPanelView = components["schemas"]["BulletsPanelView"];
export type ScoreComparisonView = components["schemas"]["ScoreComparisonView"];
export type BulletRewriteView = components["schemas"]["RewriteBulletResponse"];
export type RemovedSkillView = components["schemas"]["RemovedSkillResponse"];
export type StructuredResume = components["schemas"]["StructuredResume"];
export type ResumeSection = components["schemas"]["ResumeSection"];
export type ResumeEntry = components["schemas"]["ResumeEntry"];
export type TextSpan = components["schemas"]["TextSpan"];
export type KeyValueLine = components["schemas"]["KeyValueLine"];
export type ResumeContact = components["schemas"]["ResumeContact"];
export type OriginalSection = components["schemas"]["OriginalSection"];
export type EditedDocumentsView = components["schemas"]["EditedDocumentsView"];

export type JobPreferenceRequest = components["schemas"]["JobPreferenceRequest"];
export type JobPreferenceResponse = components["schemas"]["JobPreferenceResponse"];
export type PostedWithin = NonNullable<JobPreferenceRequest["searchPostedWithin"]>;
export type SearchSite = NonNullable<JobPreferenceRequest["searchSites"]>[number];
export type JobSuggestion = components["schemas"]["JobSuggestionResponse"];
export type JobSuggestionPage = components["schemas"]["JobSuggestionPageResponse"];
export type ImportPostRequest = components["schemas"]["ImportPostRequest"];
export type SearchRun = components["schemas"]["SearchRunResponse"];
export type SearchStatus = components["schemas"]["SearchStatusResponse"];
export type SearchProgressCounts = components["schemas"]["SearchProgressResponse"];
export type PromotedJob = components["schemas"]["PromotedJobResponse"];
export type SuggestionCount = components["schemas"]["SuggestionCountResponse"];
export type JobOrigin = NonNullable<RecentJobView["origin"]>;
export type PreferenceMatch = components["schemas"]["PreferenceMatch"];
export type CriterionMatch = components["schemas"]["CriterionMatch"];
export type AnalysisJobView = components["schemas"]["AnalysisJobView"];
export type WorkModel = NonNullable<AnalysisJobView["workModel"]>;
export type ContractType = NonNullable<JobPreferenceResponse["contractTypes"]>[number];
export type PreferenceCriterion = NonNullable<CriterionMatch["criterion"]>;
export type MatchStatus = NonNullable<CriterionMatch["status"]>;

export type AiSettingsView = components["schemas"]["AiSettingsView"];
export type AiProviderView = components["schemas"]["AiProviderView"];
export type AiSettingsRequest = components["schemas"]["AiSettingsRequest"];
export type AiProviderRequest = components["schemas"]["AiProviderRequest"];
export type AiConnectionTestRequest = components["schemas"]["AiConnectionTestRequest"];
export type AiConnectionTestResult = components["schemas"]["AiConnectionTestResult"];
export type AiProvider = AiProviderRequest["provider"];
export type AiModelList = components["schemas"]["AiModelList"];
export type AiFailureKind = NonNullable<AiConnectionTestResult["failureKind"]>;

export type ResumeSummary = components["schemas"]["ResumeSummary"];
export type ResumeOrigin = NonNullable<ResumeSummary["origin"]>;
export type ResumeVersionSummary = components["schemas"]["ResumeVersionSummary"];
export type EditableResumeView = components["schemas"]["EditableResumeView"];

export type PromptTemplateSummary = components["schemas"]["PromptTemplateSummary"];
export type PromptTemplateView = components["schemas"]["PromptTemplateView"];
export type PromptTemplateRequest = components["schemas"]["PromptTemplateRequest"];

export type SelectionStage =
	| "INTERESTED"
	| "APPLIED"
	| "SCREENING"
	| "HR_INTERVIEW"
	| "TECHNICAL_TEST"
	| "TECHNICAL_INTERVIEW"
	| "MANAGER_INTERVIEW"
	| "OFFER"
	| "HIRED"
	| "REJECTED"
	| "WITHDRAWN";

export type StageMovement = {
	id: string;
	stage: SelectionStage;
	note: string | null;
	stageAt: string | null;
	movedAt: string;
};

export type NoteText = {
	content: string;
	updatedAt: string | null;
};

export type ScheduleStatus = "SCHEDULED" | "DONE" | "CANCELED" | "RESCHEDULED";

export type SelectionSchedule = {
	id: string;
	processId: string;
	stage: SelectionStage;
	scheduledAt: string;
	durationMinutes: number | null;
	location: string | null;
	notes: string | null;
	status: ScheduleStatus;
	createdAt: string;
	updatedAt: string;
};

export type SelectionProcess = {
	id: string;
	jobPostingId: string;
	jobCode: number | null;
	company: string | null;
	jobTitle: string | null;
	jobUrl: string | null;
	processUrl: string | null;
	stage: SelectionStage;
	appliedOn: string | null;
	nextStepOn: string | null;
	contactName: string | null;
	contactEmail: string | null;
	contactPhone: string | null;
	salary: number | null;
	notes: string | null;
	createdAt: string;
	updatedAt: string;
	history: StageMovement[];
	schedules: SelectionSchedule[];
	nextSchedule: SelectionSchedule | null;
	stageSince: string | null;
};

export type CalendarEvent = {
	scheduleId: string;
	processId: string;
	company: string | null;
	jobTitle: string | null;
	stage: SelectionStage;
	status: ScheduleStatus;
	scheduledAt: string;
	durationMinutes: number | null;
	location: string | null;
	notes: string | null;
};

export type AppNotification = {
	id: string;
	type: "SCHEDULE_REMINDER" | "SCHEDULE_OVERDUE" | "NEXT_STEP_OVERDUE";
	title: string;
	message: string;
	processId: string | null;
	scheduleId: string | null;
	createdAt: string;
	readAt: string | null;
};

export type NotificationChannel = "IN_APP" | "EMAIL" | "PUSH";

export type NotificationSettings = {
	leadMinutes: number[];
	channels: NotificationChannel[];
	timezone: string;
	availableChannels: { channel: NotificationChannel; available: boolean }[];
};

export type NotificationSettingsRequest = Pick<NotificationSettings, "leadMinutes" | "channels" | "timezone">;

export type GoogleCalendarStatus = {
	configured: boolean;
	connected: boolean;
	accountEmail: string | null;
	redirectUri: string;
	clientId: string | null;
};

export type GoogleCalendarEvent = {
	id: string;
	title: string;
	start: string;
	end: string;
	allDay: boolean;
	link: string | null;
};

export type CoverLetter = {
	id: string;
	jobPostingId: string;
	resumeVersionId: string | null;
	content: string;
	aiModel: string | null;
	createdAt: string;
	updatedAt: string;
};

export type InterviewQuestion = {
	question: string;
	requirement: string | null;
	reason: string | null;
	answerTip: string | null;
};

export type InterviewQuestionSet = {
	id: string;
	jobPostingId: string;
	resumeVersionId: string | null;
	aiModel: string | null;
	createdAt: string;
	questions: InterviewQuestion[];
};

export type CandidateQuestion = {
	question: string;
	topic: string | null;
	reason: string | null;
};

export type CandidateQuestionSet = {
	id: string;
	jobPostingId: string;
	aiModel: string | null;
	createdAt: string;
	questions: CandidateQuestion[];
};

export type AppVersion = components["schemas"]["AppVersionResponse"];
export type DatabaseSettings = components["schemas"]["DatabaseSettingsResponse"];
export type ExternalDatabaseRequest = components["schemas"]["ExternalDatabaseRequest"];
export type ConnectionCheck = components["schemas"]["ConnectionCheckResponse"];
export type DatabaseSwitch = components["schemas"]["DatabaseSwitchResponse"];
export type SslMode = NonNullable<ExternalDatabaseRequest["sslMode"]>;

export type JobCostResponse = components["schemas"]["JobCostResponse"];
export type StageCostResponse = components["schemas"]["StageCostResponse"];
