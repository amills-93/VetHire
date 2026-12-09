import jargonData from '~/data/jargon.json'
import type { ResumeSection, ResumeSuggestion } from '~/composables/useResume'

interface JargonRule {
  pattern: string
  replacement: string
  category: string
  why: string
}

export function generateSuggestions(
  sections: ResumeSection[],
  targetRole: string = 'IT / Cybersecurity Management'
): ResumeSuggestion[] {
  const suggestions: ResumeSuggestion[] = []
  let sugCounter = 1

  const allRules: JargonRule[] = [
    ...(jargonData.ranks || []),
    ...(jargonData.acronyms || [])
  ]

  for (const section of sections) {
    for (const bullet of section.bullets) {
      // Combine every matching rule into one suggestion per bullet, so
      // accepting one suggestion never overwrites another on the same bullet.
      let suggestedText = bullet.original
      const matched: JargonRule[] = []
      for (const rule of allRules) {
        try {
          const regex = new RegExp(rule.pattern, 'i')
          const next = suggestedText.replace(regex, rule.replacement)
          if (next !== suggestedText) {
            suggestedText = next
            matched.push(rule)
          }
        } catch {
          continue
        }
      }
      if (matched.length > 0) {
        suggestions.push({
          id: `sug-${sugCounter++}`,
          bulletId: bullet.id,
          category: matched[0].category,
          original: bullet.original,
          suggested: suggestedText,
          why: matched.map(r => r.why).filter((w, i, a) => a.indexOf(w) === i).join(' '),
          impact: 0,
          status: 'pending'
        })
      }
    }
  }

  const profileSection = sections.find(s => 
    s.id.toLowerCase().includes('profile') || 
    s.id.toLowerCase().includes('summary') ||
    s.title.toLowerCase().includes('profile') ||
    s.title.toLowerCase().includes('summary')
  )

  if (profileSection && profileSection.bullets.length > 0) {
    const firstBullet = profileSection.bullets[0]
    const hasProfileSug = suggestions.some(s => s.bulletId === firstBullet.id)
    if (!hasProfileSug) {
      suggestions.unshift({
        id: `sug-${sugCounter++}`,
        bulletId: firstBullet.id,
        category: 'Clarify target title',
        original: firstBullet.original,
        suggested: `${targetRole} with proven background directing complex operations, enterprise readiness, and cross-functional teams.`,
        why: 'Civilian hiring managers and ATS systems prioritize clear industry role titles over broad military job codes.',
        impact: 6,
        status: 'pending'
      })
    }
  }

  const metricRegex = /\b\d+(\.\d+)?%|\$\d+|\b\d{1,3}(,\d{3})+|\b\d+\+?\b|\b\d+x\b/i
  const expSection = sections.find(s => 
    s.id.toLowerCase().includes('experience') || 
    s.title.toLowerCase().includes('experience')
  )

  if (expSection) {
    for (const bullet of expSection.bullets) {
      if (!metricRegex.test(bullet.original) && suggestions.length < 8) {
        const hasSug = suggestions.some(s => s.bulletId === bullet.id)
        if (!hasSug) {
          suggestions.push({
            id: `sug-${sugCounter++}`,
            bulletId: bullet.id,
            category: 'Add measurable results',
            original: bullet.original,
            suggested: `${bullet.original.replace(/\.$/, '')}, resulting in [your result, e.g. % improved, $ saved, people led].`,
            why: 'Adding quantified metrics (percentages, volume, or team size) proves business impact to private sector recruiters. Fill in a real number from your own experience.',
            impact: 5,
            status: 'pending'
          })
          break
        }
      }
    }
  }

  if (suggestions.length === 0) {
    const fallbackBullet = sections[0]?.bullets[0]
    if (fallbackBullet) {
      suggestions.push({
        id: `sug-${sugCounter++}`,
        bulletId: fallbackBullet.id,
        category: 'Tailor for civilian job market',
        original: fallbackBullet.original,
        suggested: `Results-driven ${targetRole} professional with proven expertise in team leadership and process optimization.`,
        why: 'Reframes military service into direct private-sector leadership qualifications.',
        impact: 6,
        status: 'pending'
      })
    }
  }

  return suggestions
}
