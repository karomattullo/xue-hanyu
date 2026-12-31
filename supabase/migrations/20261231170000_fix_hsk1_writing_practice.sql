-- Keep the HSK 1 writing practice strictly beginner-level.
-- Advanced prompts that were incorrectly assigned to HSK 1 remain in the bank as drafts.
UPDATE public.questions
SET status = 'draft'
WHERE id IN (
  '950180b4-9180-46c7-9467-a3efe2e950a7',
  'd20e3bdb-6ca7-4cb0-bf21-f8be9764d195',
  '5bf3249e-01c4-4091-afe2-2c71bdcf6cb2',
  '00de8bc3-3916-4fda-82e0-b44a1c653b6d',
  '675b121f-6396-4831-9089-94782dd87a11',
  'e3e3f893-ab20-4210-ad56-74a33b85fec7',
  '0ebf8bfd-78dd-4992-891c-3e22dbd35d5a',
  '4b0dea6b-51cb-4a2a-b189-649c36ef7a30',
  '1a352ca4-5e39-4236-b77b-6d435cb144df',
  '191b3888-eef6-4d09-81f0-11d4eb14379c',
  '6b9c469b-4555-4528-b442-349d0d5dc4ac',
  '4ba7dddb-c546-4ac3-aef9-13446b680773'
);

-- Add a beginner-appropriate sample answer with pinyin to the daily-routine task.
UPDATE public.questions
SET prompt = jsonb_set(
  prompt,
  '{sample_answer}',
  '{"hanzi":"我早上七点起床。然后我吃早饭。我上午去学校。晚上我看书。","pinyin":"Wǒ zǎoshang qī diǎn qǐchuáng. Ránhòu wǒ chī zǎofàn. Wǒ shàngwǔ qù xuéxiào. Wǎnshang wǒ kàn shū."}'::jsonb,
  true
)
WHERE id = '8a2e4aaa-385f-4847-8fe2-c62e513b8e70';
