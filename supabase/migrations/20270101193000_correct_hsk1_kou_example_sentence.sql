-- Correct the HSK 1 example for 口 as a family-member measure word.
update public.dictionary_entries
set examples='[{"hanzi":"我家有三口人。","pinyin":"Wǒ jiā yǒu sān kǒu rén.","tg":"Дар оилаи мо се нафар ҳастанд."}]'::jsonb
where id='37c0609b-6baf-454f-b5c6-056227588812'::uuid
  and hsk_level=1;
