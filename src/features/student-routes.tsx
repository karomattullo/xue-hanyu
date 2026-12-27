import type { RouteDef } from '../lib/router';
import { AITeacher } from './ai';
import { CertificatesPage, CertificateView } from './certificates';
import { CommunityPage } from './community';
import { ExamAttemptPage, ExamsPage } from './exams';
import { CharactersPage, DictionaryPage, GrammarPage, VocabularyPage } from './language';
import { CompletedLevels, Courses, Dashboard, LearningPath, LessonPage, Progress } from './learn';
import { CulturePage, CultureArticle, LibraryPage, LibraryReader, VideoPage, VideosPage } from './media';
import { CalendarPage, GoalsPage, LeaderboardPage, PremiumPage, ProfilePage, Reminders, SettingsPage, StatsPage } from './personal';
import { PresentationPage } from './presentations';
import { ExercisePage, SkillPage } from './skills';
import { PlacementRedirect } from './placement';
import { useAuth } from '../lib/auth';
import { useT } from '../lib/i18n';
import { PremiumGate } from '../components/ui';
import type { ReactNode } from 'react';

/** Frontend lock for the Premium-only modules. The database and Edge Functions enforce the same rule independently. */
function PremiumOnly({ titleKey, features, children }: { titleKey: string; features: string[]; children: ReactNode }) {
  const { isPremium } = useAuth(); const t = useT();
  return isPremium ? <>{children}</> : <PremiumGate title={t(titleKey)}><ul className="mx-auto max-w-md list-disc space-y-1 pl-5 text-left text-sm text-slate-700">{features.map((f) => <li key={f}>{f}</li>)}</ul></PremiumGate>;
}

const skill = (s: 'listening' | 'reading' | 'writing' | 'speaking', k: string, intro: string) => () => <SkillPage skill={s} titleKey={k} intro={intro} />;
export const studentRoutes: RouteDef[] = [
  { path: '/app', render: () => <Dashboard /> },
  { path: '/app/path', render: () => <LearningPath /> },
  { path: '/app/courses', render: () => <Courses /> },
  { path: '/app/courses/lesson/:id', render: () => <LessonPage /> },
  { path: '/app/presentation/:id', render: () => <PresentationPage /> },
  { path: '/app/vocabulary', render: () => <VocabularyPage /> },
  { path: '/app/grammar', render: () => <GrammarPage /> },
  { path: '/app/listening', render: skill('listening', 'nav.listening', 'Audio with questions, two-speaker conversations and dictation.') },
  { path: '/app/speaking', render: () => <PremiumOnly titleKey="nav.speaking" features={['Record Mandarin speaking exercises', 'Speech-recognition transcript of what you said', 'Grammar and vocabulary feedback', 'Correct pronunciation audio and repeat exercises']}>{skill('speaking', 'nav.speaking', 'Record yourself and get a transcript with grammar and vocabulary feedback. Pronunciation and tones are never scored.')()}</PremiumOnly> },
  { path: '/app/reading', render: skill('reading', 'nav.reading', 'Graded texts with comprehension questions.') },
  { path: '/app/writing', render: () => <PremiumOnly titleKey="nav.writing" features={['Arrange words, translate sentences, write short texts', 'Image-based writing, with or without Pinyin', 'AI rubric evaluation: grammar, vocabulary, sentence structure, relevance']}>{skill('writing', 'nav.writing', 'Sentence building, translation, short texts — with or without Pinyin. AI evaluation uses a 4-criterion rubric.')()}</PremiumOnly> },
  { path: '/app/practice/:id', render: () => <ExercisePage /> },
  { path: '/app/exams', render: () => <ExamsPage /> },
  { path: '/app/placement', render: () => <PlacementRedirect /> },
  { path: '/app/exams/:id', render: () => <ExamAttemptPage /> },
  { path: '/app/ai', render: () => <PremiumOnly titleKey="nav.ai" features={['Ask about grammar, vocabulary and exercises', 'Answers grounded in approved HanYu Academy materials', 'Conversation history, up to 50 messages per day']}><AITeacher /></PremiumOnly> },
  { path: '/app/progress', render: () => <Progress /> },
  { path: '/app/dictionary', render: () => <DictionaryPage /> },
  { path: '/app/characters', render: () => <CharactersPage /> },
  { path: '/app/videos', render: () => <VideosPage /> },
  { path: '/app/videos/:id', render: () => <VideoPage /> },
  { path: '/app/library', render: () => <LibraryPage /> },
  { path: '/app/library/:id', render: () => <LibraryReader /> },
  { path: '/app/culture', render: () => <CulturePage /> },
  { path: '/app/culture/:id', render: () => <CultureArticle /> },
  { path: '/app/goals', render: () => <GoalsPage /> },
  { path: '/app/calendar', render: () => <CalendarPage /> },
  { path: '/app/reminders', render: () => <Reminders /> },
  { path: '/app/stats', render: () => <StatsPage /> },
  { path: '/app/profile', render: () => <ProfilePage /> },
  { path: '/app/community', render: () => <CommunityPage /> },
  { path: '/app/certificates', render: () => <CertificatesPage /> },
  { path: '/app/certificates/:code', render: () => <CertificateView /> },
  { path: '/app/settings', render: () => <SettingsPage /> },
  { path: '/app/completed', render: () => <CompletedLevels /> },
  { path: '/app/premium', render: () => <PremiumPage /> },
  { path: '/app/leaderboard', render: () => <LeaderboardPage /> },
];
