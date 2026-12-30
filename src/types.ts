import type { I18nText } from './lib/i18n';
export type Access = 'free' | 'premium';
export type Status = 'draft' | 'published' | 'archived';
export interface Level { id: string; level: number; name_i18n: I18nText; pass_percent: number; cumulative_word_count: number }
export interface Course { id: string; level_id: string; title_i18n: I18nText; description_i18n: I18nText; status: Status; access_level: Access; sort_order: number; is_demo: boolean }
export interface Unit { id: string; course_id: string; title_i18n: I18nText; status: Status; sort_order: number }
export interface Lesson { id: string; unit_id: string; title_i18n: I18nText; summary_i18n: I18nText; estimated_minutes: number | null; status: Status; access_level: Access; sort_order: number; is_demo: boolean }
export interface Vocab { id: string; level_id: string; lesson_id: string | null; hanzi: string; pinyin: string; translations: Record<string, string>; examples: Example[]; audio_path: string | null; is_demo: boolean }
export interface Example { hanzi: string; pinyin?: string; translations?: Record<string, string> }
export interface Grammar { id: string; level_id: string; title_i18n: I18nText; explanation_i18n: I18nText; structure: string | null; examples: Example[]; common_mistakes_i18n: I18nText; is_demo: boolean }
export interface Presentation { id: string; lesson_id: string; title_i18n: I18nText; description_i18n: I18nText; sort_order: number; access_level: Access; allow_download: boolean; status: Status; page_count: number | null; is_demo: boolean }
export interface PFile { id: string; presentation_id: string; kind: 'original_pptx' | 'original_pdf' | 'rendered_pdf'; storage_path: string; conversion: string; conversion_error: string | null; is_current: boolean; size_bytes: number; page_count: number | null }
export interface Question { id: string; skill: string; type: string; prompt: { text_i18n?: I18nText; hanzi?: string; pinyin?: string; passage_hanzi?: string; passage_pinyin?: string; image_path?: string; audio_path?: string; [key: string]: unknown }; options: { id: string; text?: string; pinyin?: string; text_i18n?: I18nText }[] | null; max_score: number; position?: number; section?: string; answer?: unknown }
export interface Exercise { id: string; lesson_id: string | null; skill: string; level_id: string | null; title_i18n: I18nText; instructions_i18n: I18nText; status: Status; is_demo: boolean }
export interface Stats { xp_total: number; student_level: number; streak_current: number; streak_longest: number; last_study_day: string | null }
export interface Settings { ui_language: 'tg' | 'ru' | 'zh'; show_pinyin: boolean; daily_goal_minutes: number | null; notify_study: boolean; notify_goals: boolean; notify_vocab: boolean; notify_unfinished: boolean; preferred_study_time: string | null; privacy_leaderboard: boolean; privacy_profile_visible: boolean; privacy_show_badges: boolean; privacy_find_me: boolean }
export interface Profile { id: string; display_name: string; avatar_path: string | null; bio: string | null; country: string | null; profile_theme?: 'classic' | 'ocean' | 'royal' | 'forest' }
export type Row = Record<string, any>;
