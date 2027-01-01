-- Correct a stray CJK character in the Russian translation of 皮.
update public.dictionary_entries set translations=jsonb_set(translations,'{ru}',to_jsonb('кожа; кожура; оболочка'::text)) where hsk_level=6 and hanzi='皮' and pinyin='pí';
