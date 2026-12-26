import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Mirrors apps/content/serializers.py (PublishedActSerializer) in the backend repository.
// Files in src/content/acts/*.json are produced by `manage.py export_static`.
const acts = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/acts' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    official_title: z.string().default(''),
    kind: z.enum(['discussed', 'enacted']),
    number: z.string().default(''),
    topic: z.string().default(''),
    adopting_body: z.string().default(''),
    stage_label: z.string().default(''),
    stage_step: z.number().int().min(0).max(5).nullable().optional(),
    stage_date: z.string().nullable().default(null),
    effective_date: z.string().nullable().default(null),
    discussion_deadline: z.string().nullable().default(null),
    lead: z.string(),
    tldr: z.object({ what: z.string(), who: z.string(), next: z.string() }),
    before_after: z.array(z.object({ before: z.string(), after: z.string(), where: z.string().default('') })).default([]),
    money: z.array(z.object({ who: z.string(), for: z.string(), amount: z.string(), repeat: z.string().default(''), where: z.string().default('') })).default([]),
    roles: z.array(z.object({ role: z.string(), changes: z.string(), todo: z.string(), when: z.string().default('') })).default([]),
    unknowns: z.string(),
    destination: z.object({ addressee: z.string().optional(), channel: z.string().optional(), answer_deadline: z.string().optional() }).default({}),
    sources: z.array(z.object({ title: z.string(), url: z.string(), accessed: z.string().default('') })).default([]),
    source_url: z.string().default(''),
    source_checked_at: z.string().nullable().default(null),
    telegram_post: z.string().default(''),
    arguments: z.array(z.object({ title: z.string(), plain_text: z.string(), letter_text: z.string(), basis: z.string().default('') })).default([]),
    join_count: z.number().default(0),
    similar_acts: z.array(z.object({
      slug: z.string(),
      title: z.string(),
      kind: z.enum(['discussed', 'enacted']),
      number: z.string().default(''),
      topic: z.string().default(''),
      stage_label: z.string().default(''),
      stage_date: z.string().nullable().default(null),
      effective_date: z.string().nullable().default(null),
      lead: z.string(),
      join_count: z.number().default(0),
    })).default([]),
    published_at: z.string().nullable().default(null),
  }),
});

export const collections = { acts };
