ALTER TABLE public.culture_articles
  ADD COLUMN level_id uuid
  REFERENCES public.hsk_levels(id)
  ON DELETE SET NULL;

CREATE INDEX culture_articles_level_id_idx
  ON public.culture_articles(level_id);

DO $$
DECLARE
  updated_count integer;
BEGIN
  UPDATE public.culture_articles AS a
  SET level_id = h.id,
      updated_at = now()
  FROM public.hsk_levels AS h,
       (VALUES
         ('中国人的问候方式', 1),
         ('中国学生的一天', 2),
         ('中国人的日常饮食', 3),
         ('中国城市里的公共交通', 4),
         ('春节与家庭团聚', 5),
         ('中国茶文化', 6)
       ) AS mapping(title_zh, hsk_level)
  WHERE a.title_i18n ->> 'zh' = mapping.title_zh
    AND h.level = mapping.hsk_level;

  GET DIAGNOSTICS updated_count = ROW_COUNT;
  IF updated_count <> 6 THEN
    RAISE EXCEPTION 'Expected to assign six culture articles, updated %', updated_count;
  END IF;
END $$;
