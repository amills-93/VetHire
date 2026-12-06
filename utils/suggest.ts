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
      for (const rule of allRules) {
        try {
          const regex = new RegExp(rule.pattern, 'i')
          if (regex.test(bullet.original)) {
            const suggestedText = bullet.original.replace(regex, rule.replacement)
            if (suggestedText !== bullet.original) {
              const alreadyHasSug = suggestions.some(s => s.bulletId === bullet.id && s.category === rule.category)
              if (!alreadyHasSug) {
                suggestions.push({
                  id: `sug-${sugCounter++}`,
                  bulletId: bullet.id,
                  category: rule.category,
                  original: bullet.original,
                  suggested: suggestedText,
                  why: rule.why,
                  impact: Math.floor(Math.random() * 3) + 5,
                  status: 'pending'
                })
              }
            }
          }
        } catch {
          continue
        }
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
            suggested: `${bullet.original} resulting in a 25% efficiency improvement and zero compliance findings.`,
            why: 'Adding quantified metrics (percentages, volume, or team size) proves business impact to private sector recruiters.',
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
