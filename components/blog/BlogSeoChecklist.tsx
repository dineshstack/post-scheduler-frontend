'use client'

import { useState } from 'react'
import { CheckCircle2, ChevronDown, ChevronUp, Circle, ShieldCheck } from 'lucide-react'
import { useSeoGuidelines } from '@/lib/hooks'
import type { SeoChecklistItem } from '@/lib/types'

const CATEGORY_LABELS: Record<string, string> = {
  the_snippet_rule:            'The snippet rule',
  llm_snippet:                 'LLM snippet',
  faq_and_schema:              'FAQ & schema',
  title_and_meta_title:        'Title & meta title',
  slug:                        'Slug',
  content:                     'Content',
  what_to_write_about:         'What to write about',
  internal_links_and_clusters: 'Internal links & clusters',
  tags:                        'Tags',
  freshness_and_images:        'Freshness & images',
  before_publishing:           'Before publishing',
  after_publishing:            'After publishing',
}

const CATEGORY_ICONS: Record<string, string> = {
  the_snippet_rule:            '🎯',
  llm_snippet:                 '🤖',
  faq_and_schema:              '❓',
  title_and_meta_title:        '✍️',
  slug:                        '🔗',
  content:                     '📄',
  what_to_write_about:         '💡',
  internal_links_and_clusters: '🔀',
  tags:                        '🏷️',
  freshness_and_images:        '🖼️',
  before_publishing:           '✅',
  after_publishing:            '🚀',
}

export default function BlogSeoChecklist() {
  const { data, isLoading } = useSeoGuidelines()
  const [checked, setChecked]   = useState<Set<string>>(new Set())
  const [expanded, setExpanded] = useState<Set<string>>(
    new Set(['the_snippet_rule', 'llm_snippet', 'faq_and_schema']))
  const [collapsed, setCollapsed] = useState(false)

  if (isLoading || !data?.seo_checklist) return null

  const checklist = data.seo_checklist as Record<string, SeoChecklistItem[]>
  // Reference items are policy, not per-post actions, so they are not shown in
  // the compose panel at all — the full text lives on the SEO Playbook page.
  const categories = Object.entries(checklist)
    .map(([cat, items]) => [cat, items.filter((i) => i.kind !== 'reference')] as const)
    .filter(([, items]) => items.length > 0)

  const autoTotal = Object.values(checklist).flat().filter((i) => i.kind === 'auto').length
  // Score counts only what you decide. Ticking a box for something the linter
  // already blocks on is busywork, and an unreachable score reads as broken.
  const totalItems = categories.reduce(
    (sum, [, items]) => sum + items.filter((i) => i.kind === 'judgement').length, 0)
  const checkedCount = checked.size
  const pct          = totalItems > 0 ? Math.round((checkedCount / totalItems) * 100) : 0
  const allDone      = pct === 100

  const toggleItem = (key: string) => {
    setChecked((prev) => {
      const next = new Set(prev)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })
  }

  const toggleCategory = (cat: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      next.has(cat) ? next.delete(cat) : next.add(cat)
      return next
    })
  }

  const categoryProgress = (cat: string, items: readonly SeoChecklistItem[]) =>
    items.filter((it, i) => it.kind === 'judgement' && checked.has(`${cat}:${i}`)).length

  const categoryTotal = (items: readonly SeoChecklistItem[]) =>
    items.filter((i) => i.kind === 'judgement').length

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-card)] overflow-hidden">
      {/* Header */}
      <button
        type="button"
        onClick={() => setCollapsed((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 hover:bg-[var(--surface-subtle)] transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-[var(--text-base)]">SEO Checklist</span>
          {allDone ? (
            <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="h-3 w-3" /> Ready!
            </span>
          ) : (
            <span className="text-[10px] font-medium text-[var(--text-faint)] bg-[var(--surface-subtle)] px-2 py-0.5 rounded-full">
              {checkedCount}/{totalItems}
            </span>
          )}
        </div>
        {collapsed ? <ChevronDown className="h-4 w-4 text-[var(--text-faint)]" /> : <ChevronUp className="h-4 w-4 text-[var(--text-faint)]" />}
      </button>

      {!collapsed && (
        <>
          {/* Progress bar */}
          <div className="px-4 pb-3">
            <div className="w-full h-1.5 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${allDone ? 'bg-emerald-500' : 'bg-[var(--accent)]'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-[10px] text-[var(--text-faint)] mt-1">
              {pct}% of your calls made · {autoTotal} more enforced automatically at publish
            </p>
          </div>

          {/* Categories */}
          <div className="border-t border-[var(--line)] divide-y divide-[var(--line)]">
            {categories.map(([cat, items]) => {
              const done = categoryProgress(cat, items)
              const catTotal = categoryTotal(items)
              const catDone = done === catTotal
              const isOpen = expanded.has(cat)

              return (
                <div key={cat}>
                  <button
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-left hover:bg-[var(--surface-subtle)] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{CATEGORY_ICONS[cat] ?? '•'}</span>
                      <span className={`text-xs font-medium ${catDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--text-base)]'}`}>
                        {CATEGORY_LABELS[cat] ?? cat}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-[var(--text-faint)]">{done}/{catTotal}</span>
                      {isOpen ? <ChevronUp className="h-3 w-3 text-[var(--text-faint)]" /> : <ChevronDown className="h-3 w-3 text-[var(--text-faint)]" />}
                    </div>
                  </button>

                  {isOpen && (
                    <ul className="px-4 pb-3 space-y-2">
                      {items.map((item, i) => {
                        const key = `${cat}:${i}`

                        // Already enforced by the pre-publish lint — surfaced so
                        // you know it is covered, but not as a box to tick.
                        if (item.kind === 'auto') {
                          return (
                            <li key={key}>
                              <div
                                className="flex items-start gap-2.5"
                                title="Checked automatically before this post can publish"
                              >
                                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500/60" />
                                <span className="text-xs leading-relaxed text-[var(--text-faint)]">
                                  {item.text}
                                </span>
                              </div>
                            </li>
                          )
                        }

                        const isChecked = checked.has(key)
                        return (
                          <li key={key}>
                            <label className="flex items-start gap-2.5 cursor-pointer group">
                              <button
                                type="button"
                                onClick={() => toggleItem(key)}
                                className="mt-0.5 shrink-0 text-[var(--text-faint)] group-hover:text-[var(--accent)] transition-colors"
                              >
                                {isChecked
                                  ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                  : <Circle className="h-3.5 w-3.5" />}
                              </button>
                              <span
                                onClick={() => toggleItem(key)}
                                className={`text-xs leading-relaxed cursor-pointer ${isChecked ? 'line-through text-[var(--text-faint)]' : 'text-[var(--text-muted)]'}`}
                              >
                                {item.text}
                              </span>
                            </label>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>

          {/* Footer reset */}
          {checkedCount > 0 && (
            <div className="px-4 py-2.5 border-t border-[var(--line)]">
              <button
                type="button"
                onClick={() => setChecked(new Set())}
                className="text-[10px] text-[var(--text-faint)] hover:text-[var(--text-muted)] transition-colors"
              >
                Reset checklist
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
