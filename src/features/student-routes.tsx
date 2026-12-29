import type { RouteDef } from '../lib/router';
import { CertificatesPage, CertificateView } from './certificates';
import { CommunityPage } from './community';
import { ExamAttemptPage, ExamsPage } from './exams';
import { CharactersPage, DictionaryPage, GrammarPage, VocabularyPage } from './language';
import { CompletedLevels, Courses, DailyChallengePage, LearningPath, LessonPage, MistakeNotebook, Progress } from './learn';
import { HomeDashboard } from './home';
import { CulturePage, CultureArticle, RewardsShopPage, VideoPage, VideosPage } from './media';
import { AchievementsPage, AdminChatPage, HomeworkPage, CalendarPage, GoalsPage, LeaderboardPage, PremiumPage, WeeklyPlanPage, ProfilePage, Reminders, SettingsPage, StatsPage } from './personal';
import { PresentationPage } from './presentations';
import { ExercisePage, SkillPage } from './skills';
import { PlacementRedirect } from './placement';
import { BadgeShopPage } from './badges';
import { LibraryPage, LibraryReader } from './library';
import { sb, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/query';
import { ProPracticePage } from './personal';
import { useAuth } from '../lib/auth';
import { useT } from '../lib/i18n';
import { PremiumGate } from '../components/ui';
import type { ReactNode } from 'react';

/** Frontend lock for the Premium-only modules. The database and Edge Functions enforce the same rule independently. */
function PremiumOnly({ titleKey, features, children }: { titleKey: string; features: string[]; children: ReactNode }) {
  const { isPremium } = useAuth(); const t = useT();
  return isPremium ? <>{children}</> : <PremiumGate title={t(titleKey)}><ul className="mx-auto max-w-md list-disc space-y-1 pl-5 text-left text-sm text-slate-700">{features.map((f) => <li key={f}>{f}</li>)}</ul></PremiumGate>;
}

function ProFeature({ settingKey, title, children }: { settingKey: string; title: string; children: ReactNode }) {
  const { isPremium } = useAuth();
  const q = useQuery([settingKey], async () => unwrap(sb.from<{ value: unknown }>('app_settings').select('value').eq('key', settingKey).maybeSingle()));
  if (q.loading) return <div className="rounded-2xl bg-white p-6 text-sm text-slate-500">Loading…</div>;
  if (q.error || q.data?.value === false) return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">{title} ҳоло аз ҷониби админ ғайрифаъол аст.</div>;
  return isPremium ? <>{children}</> : <PremiumGate title={title}><p className="text-sm">Ин имконият танҳо барои Pro дастрас аст.</p></PremiumGate>;
}

const skill = (s: 'listening' | 'reading' | 'writing' | 'speaking', k: string, intro: string) => () => <SkillPage skill={s} titleKey={k} intro={intro} />;
export const studentRoutes: RouteDef[] = [
  { path: '/app', render: () => <HomeDashboard /> },
  { path: '/app/path', render: () => <LearningPath /> },
  { path: '/app/courses', render: () => <Courses /> },
  { path: '/app/courses/lesson/:id', render: () => <LessonPage /> },
  { path: '/app/presentation/:id', render: () => <PresentationPage /> },
  { path: '/app/vocabulary', render: () => <VocabularyPage /> },
  { path: '/app/grammar', render: () => <GrammarPage /> },
  { path: '/app/listening', render: skill('listening', 'nav.listening', 'Audio with questions, two-speaker conversations and dictation.') },
  { path: '/app/speaking', render: () => <PremiumOnly titleKey="nav.speaking" features={['Record Mandarin speaking exercises', 'Submit recordings for teacher review', 'Practise pronunciation using the device voice']}>{skill('speaking', 'nav.speaking', 'Record Mandarin speaking practice and submit recordings for teacher review. Pronunciation and tones are not automatically scored.')()}</PremiumOnly> },
  { path: '/app/reading', render: skill('reading', 'nav.reading', 'Graded texts with comprehension questions.') },
  { path: '/app/writing', render: () => <PremiumOnly titleKey="nav.writing" features={['Arrange words, translate sentences, write short texts', 'Image-based writing, with or without Pinyin', 'Teacher-reviewed writing practice with a four-criterion rubric']}>{skill('writing', 'nav.writing', 'Sentence building, translation and short texts — with or without Pinyin. Written work is reviewed by the teacher.')()}</PremiumOnly> },
  { path: '/app/practice/:id', render: () => <ExercisePage /> },
  { path: '/app/exams', render: () => <ExamsPage /> },
  { path: '/app/placement', render: () => <PlacementRedirect /> },
  { path: '/app/exams/:id', render: () => <ExamAttemptPage /> },
  { path: '/app/progress', render: () => <Progress /> },
  { path: '/app/mistakes', render: () => <MistakeNotebook /> },
  { path: '/app/daily-challenge', render: () => <DailyChallengePage /> },
  { path: '/app/dictionary', render: () => <DictionaryPage /> },
  { path: '/app/library', render: () => <LibraryPage /> },
  { path: '/app/library/:id', render: () => <LibraryReader /> },
  { path: '/app/characters', render: () => <CharactersPage /> },
  { path: '/app/videos', render: () => <VideosPage /> },
  { path: '/app/rewards', render: () => <RewardsShopPage /> },
  { path: '/app/badges', render: () => <BadgeShopPage /> },
  { path: '/app/pro-practice', render: () => <ProFeature settingKey="pro.extra_practice_tests_enabled" title="Тестҳои иловагии Pro"><ProPracticePage /></ProFeature> },
  { path: '/app/videos/:id', render: () => <VideoPage /> },
  { path: '/app/culture', render: () => <CulturePage /> },
  { path: '/app/culture/:id', render: () => <CultureArticle /> },
  { path: '/app/goals', render: () => <GoalsPage /> },
  { path: '/app/calendar', render: () => <ProFeature settingKey="pro.study_calendar_enabled" title="Тақвими шахсии омӯзиш"><CalendarPage /></ProFeature> },
  { path: '/app/reminders', render: () => <Reminders /> },
  { path: '/app/stats', render: () => <StatsPage /> },
  { path: '/app/achievements', render: () => <AchievementsPage /> },
  { path: '/app/weekly-plan', render: () => <WeeklyPlanPage /> },
  { path: '/app/chat', render: () => <PremiumOnly titleKey="nav.adminChat" features={['Direct messages to the administrator', 'Support for active Pro students']}><AdminChatPage /></PremiumOnly> },
  { path: '/app/homework', render: () => <PremiumOnly titleKey="nav.homework" features={['Submit homework in the site or as a notebook photo', 'Administrator review and approval', 'Next lesson unlocks after approval']}><HomeworkPage /></PremiumOnly> },
  { path: '/app/profile', render: () => <ProfilePage /> },
  { path: '/app/community', render: () => <CommunityPage /> },
  { path: '/app/certificates', render: () => <CertificatesPage /> },
  { path: '/app/certificates/:code', render: () => <CertificateView /> },
  { path: '/app/settings', render: () => <SettingsPage /> },
  { path: '/app/completed', render: () => <CompletedLevels /> },
  { path: '/app/premium', render: () => <PremiumPage /> },
  { path: '/app/leaderboard', render: () => <LeaderboardPage /> },
];
