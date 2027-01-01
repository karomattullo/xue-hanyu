-- Correct Chinese-only sentence for the interjection 唉
update public.dictionary_entries set examples='[{"hanzi":"唉，这次火车晚点了，我们得再等一会儿。","pinyin":"Āi, zhè cì huǒchē wǎndiǎn le, wǒmen děi zài děng yíhuìr.","tg":"Эҳ, ин дафъа қатор дер кард, мо бояд боз каме интизор шавем."}]'::jsonb where id='98b960d9-a1d0-4790-9b1f-de8e30984853'::uuid and hsk_level=5;
