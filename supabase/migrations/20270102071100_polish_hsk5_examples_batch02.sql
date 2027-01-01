-- Polish three HSK 5 example sentences for natural usage
update public.dictionary_entries set examples=case id
when '4080e0b9-b6fe-4467-90f7-6a777c92ed33'::uuid then '[{"hanzi":"这两张照片是在同一时间拍摄的。","pinyin":"Zhè liǎng zhāng zhàopiàn shì zài tóng yí shíjiān pāishè de.","tg":"Ин ду акс дар як вақт гирифта шудаанд."}]'::jsonb
when '5ea07723-8a81-488e-8702-77d905de7a1d'::uuid then '[{"hanzi":"他把一部分工资存入银行作为存款。","pinyin":"Tā bǎ yí bùfen gōngzī cún rù yínháng zuòwéi cúnkuǎn.","tg":"Ӯ як қисми маошашро ҳамчун пасандоз ба бонк мегузорад."}]'::jsonb
when 'ee10803c-f664-4e0e-9c74-54bd7ba444ff'::uuid then '[{"hanzi":"这种形式的教学很受学生欢迎。","pinyin":"Zhè zhǒng xíngshì de jiàoxué hěn shòu xuésheng huānyíng.","tg":"Ин шакли таълим дар байни хонандагон хеле маъмул аст."}]'::jsonb
end
where id in ('4080e0b9-b6fe-4467-90f7-6a777c92ed33','5ea07723-8a81-488e-8702-77d905de7a1d','ee10803c-f664-4e0e-9c74-54bd7ba444ff') and hsk_level=5;
