-- Remove stray CJK characters from the Tajik translation of 落.
update public.dictionary_entries set translations=jsonb_set(translations,'{tg}',to_jsonb('фаромӯш кардан; аз қафо мондан; чизеро бо худ нагирифтан'::text)) where hsk_level=6 and hanzi='落' and pinyin='là';
