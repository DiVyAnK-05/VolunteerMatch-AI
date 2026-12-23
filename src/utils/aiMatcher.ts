import {
  VolunteerProfile,
  Opportunity,
  CompatibilityScoreBreakdown,
  ExperienceLevel,
  TimeSlot
} from '../types';

const EXPERIENCE_WEIGHTS: Record<ExperienceLevel, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
  Expert: 4,
};

function normalizeText(text: string): string {
  return text.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
}

function tokenizeSkill(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(token => token.length >= 2);
}

function skillMatches(skillA: string, skillB: string): boolean {
  const a = normalizeText(skillA);
  const b = normalizeText(skillB);
  if (!a || !b) return false;
  if (a === b) return true;

  // Allow substring match only when both strings are reasonably specific
  const minLen = Math.min(a.length, b.length);
  if (minLen >= 5 && (a.includes(b) || b.includes(a))) {
    return true;
  }

  // Otherwise check meaningful token overlap (prevents "art" matching "startup")
  const tokensA = new Set(tokenizeSkill(skillA));
  const tokensB = tokenizeSkill(skillB);
  const stopWords = new Set(['and', 'the', 'for', 'with', 'non', 'pro', 'in', 'of']);
  return tokensB.some(t => t.length >= 3 && !stopWords.has(t) && tokensA.has(t));
}

export function determineTimeSlot(timeStr: string): TimeSlot {
  const trimmed = timeStr.trim().toLowerCase();
  const match = trimmed.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  if (!match) return 'Morning';

  let hour = Number(match[1]);
  const meridiem = match[3];

  if (meridiem === 'pm' && hour < 12) hour += 12;
  if (meridiem === 'am' && hour === 12) hour = 0;

  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
}

const CAUSE_STOP_WORDS = new Set([
  'and', 'the', 'for', 'with', 'non', 'pro', 'in', 'of',
  'care', 'aid', 'support', 'relief', 'community', 'welfare', 'skills'
]);

function causeMatches(interest: string, cause: string): boolean {
  const a = normalizeText(interest);
  const b = normalizeText(cause);
  if (!a || !b) return false;
  if (a === b) return true;

  const tokensA = new Set(tokenizeSkill(interest).filter(t => t.length >= 4 && !CAUSE_STOP_WORDS.has(t)));
  const tokensB = tokenizeSkill(cause).filter(t => t.length >= 4 && !CAUSE_STOP_WORDS.has(t));
  return tokensB.some(t => tokensA.has(t));
}

function getLocationScore(volunteer: VolunteerProfile, opportunity: Opportunity): number {
  if (opportunity.locationType === 'remote') {
    if (volunteer.remotePreference === 'remote') return 98;
    if (volunteer.remotePreference === 'hybrid' || volunteer.remotePreference === 'any') return 90;
    return 60;
  }

  if (volunteer.remotePreference === 'remote') return 35;

  const volLoc = volunteer.location.toLowerCase();
  const oppLoc = opportunity.location.toLowerCase();
  const addrLoc = (opportunity.address || '').toLowerCase();

  if (volLoc === oppLoc || oppLoc.includes('south delhi')) return 96;
  if (addrLoc.includes('south-east') || oppLoc.includes('south-east') || oppLoc.includes('sarita vihar')) return 88;
  if (oppLoc.includes('east delhi') || oppLoc.includes('yamuna')) return 78;
  if (oppLoc.includes('central delhi') || oppLoc.includes('connaught')) return 82;
  if (oppLoc.includes('north') || oppLoc.includes('kashmere')) return 70;
  if (oppLoc.includes('delhi') || addrLoc.includes('delhi')) return 76;
  if (oppLoc.includes('noida') || oppLoc.includes('gurgaon') || oppLoc.includes('gurugram') || oppLoc.includes('ncr')) return 64;
  return 40;
}

export function calculateCompatibilityScore(
  volunteer: VolunteerProfile,
  opportunity: Opportunity
): CompatibilityScoreBreakdown {
  // 1. SKILLS SCORE (Weight: 35%)
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  const reqSkills = opportunity.requiredSkills || [];
  const prefSkills = opportunity.preferredSkills || [];

  let reqMatchedCount = 0;
  reqSkills.forEach(req => {
    const isMatch = volunteer.skills.some(vs => skillMatches(vs, req));
    if (isMatch) {
      reqMatchedCount++;
      matchedSkills.push(req);
    } else {
      missingSkills.push(req);
    }
  });

  let prefMatchedCount = 0;
  prefSkills.forEach(pref => {
    const isMatch = volunteer.skills.some(vs => skillMatches(vs, pref));
    if (isMatch) {
      prefMatchedCount++;
      if (!matchedSkills.includes(pref)) matchedSkills.push(pref);
    }
  });

  let skillsScore = 70;
  if (reqSkills.length > 0) {
    const reqRatio = reqMatchedCount / reqSkills.length;
    const prefRatio = prefSkills.length > 0 ? prefMatchedCount / prefSkills.length : reqRatio;
    skillsScore = Math.round((reqRatio * 0.72 + prefRatio * 0.28) * 100);
  } else if (prefSkills.length > 0) {
    skillsScore = Math.round((prefMatchedCount / prefSkills.length) * 100);
  }

  // 2. CAUSE / INTERESTS SCORE (Weight: 25%)
  const oppCauses = opportunity.causes && opportunity.causes.length > 0
    ? opportunity.causes
    : [opportunity.category];
  const primaryMatches = volunteer.interests.some(vi => causeMatches(vi, opportunity.category));
  let causeMatchesCount = 0;
  oppCauses.forEach(c => {
    if (volunteer.interests.some(vi => causeMatches(vi, c))) {
      causeMatchesCount++;
    }
  });

  let interestsScore = 28;
  if (causeMatchesCount > 0 || primaryMatches) {
    const ratio = causeMatchesCount / oppCauses.length;
    interestsScore = Math.min(100, Math.round((primaryMatches ? 0.55 : 0.35) * 100 + ratio * 45));
  }

  // 3. AVAILABILITY SCORE (Weight: 20%)
  const volunteerDays = volunteer.availability.days;
  const volunteerSlots = volunteer.availability.timeSlots;

  let availabilityScore = 60;
  if (opportunity.shifts && opportunity.shifts.length > 0) {
    let matchingShiftsCount = 0;
    opportunity.shifts.forEach(shift => {
      const dayMatches = volunteerDays.includes(shift.dayOfWeek);
      const slot = determineTimeSlot(shift.startTime);
      const slotMatches = volunteerSlots.includes(slot) || volunteerSlots.includes('Flexible');
      if (dayMatches && slotMatches) {
        matchingShiftsCount += 1;
      } else if (dayMatches) {
        matchingShiftsCount += 0.55;
      } else if (slotMatches) {
        matchingShiftsCount += 0.35;
      } else {
        matchingShiftsCount += 0.1;
      }
    });
    availabilityScore = Math.min(100, Math.round((matchingShiftsCount / opportunity.shifts.length) * 100));
  }

  // 4. EXPERIENCE SCORE (Weight: 10%)
  let experienceScore = 85;
  if (opportunity.requiredExperience && opportunity.requiredExperience !== 'Any') {
    const reqLevelVal = EXPERIENCE_WEIGHTS[opportunity.requiredExperience];
    const volLevelVal = EXPERIENCE_WEIGHTS[volunteer.experienceLevel];
    if (volLevelVal === reqLevelVal) {
      experienceScore = 100;
    } else if (volLevelVal > reqLevelVal) {
      experienceScore = Math.max(76, 100 - (volLevelVal - reqLevelVal) * 12);
    } else {
      experienceScore = Math.round((volLevelVal / reqLevelVal) * 70);
    }
  }

  // 5. LOCATION SCORE (Weight: 10%)
  const locationScore = getLocationScore(volunteer, opportunity);

  // Subtle bonus for verified NGO + hybrid preference alignment (keeps genuine separation)
  const verifiedBonus = opportunity.ngoVerified ? 2 : 0;
  const formatBonus =
    volunteer.remotePreference === 'hybrid' && opportunity.locationType === 'hybrid' ? 2 : 0;

  // OVERALL WEIGHTED CALCULATION
  const overallScore = Math.round(
    skillsScore * 0.35 +
    interestsScore * 0.25 +
    availabilityScore * 0.20 +
    experienceScore * 0.10 +
    locationScore * 0.10
  ) + verifiedBonus + formatBonus - 3;

  // AI HIGHLIGHTS & GROWTH
  const matchHighlights: string[] = [];
  if (matchedSkills.length > 0) {
    matchHighlights.push(`Direct skill synergy: ${matchedSkills.slice(0, 3).join(', ')}`);
  }
  if (interestsScore >= 80) {
    matchHighlights.push(`Deep passion alignment with ${opportunity.category} cause`);
  }
  if (availabilityScore >= 80) {
    matchHighlights.push(`Compatible shift times with your active days`);
  }
  if (opportunity.locationType === 'remote') {
    matchHighlights.push(`100% remote flexibility fits your lifestyle`);
  } else if (locationScore >= 90) {
    matchHighlights.push(`Convenient local service in ${opportunity.location}`);
  }

  const growthOpportunities: string[] = [];
  if (missingSkills.length > 0) {
    growthOpportunities.push(`Opportunity to learn & apply ${missingSkills.slice(0, 2).join(' & ')}`);
  }
  if (opportunity.urgency === 'High' || opportunity.urgency === 'Immediate Emergency') {
    growthOpportunities.push(`High community urgency: your involvement delivers immediate crisis relief`);
  }
  growthOpportunities.push(`Earn verified service hours & an official ${opportunity.category} certificate`);

  return {
    overallScore: Math.max(10, Math.min(99, overallScore)),
    skillsScore,
    interestsScore,
    availabilityScore,
    experienceScore,
    locationScore,
    matchHighlights,
    growthOpportunities,
    matchedSkills,
    missingSkills,
  };
}

export function searchOpportunitiesAI(
  query: string,
  opportunities: Opportunity[],
  volunteer: VolunteerProfile
): { opportunity: Opportunity; breakdown: CompatibilityScoreBreakdown; aiExplanation: string }[] {
  const q = query.toLowerCase().trim();
  if (!q) {
    return opportunities.map(opp => {
      const breakdown = calculateCompatibilityScore(volunteer, opp);
      return {
        opportunity: opp,
        breakdown,
        aiExplanation: `Based on your profile skills in ${volunteer.skills.slice(0, 2).join(', ')} and interest in ${volunteer.interests[0] || 'community causes'}.`
      };
    }).sort((a, b) => b.breakdown.overallScore - a.breakdown.overallScore);
  }

  return opportunities.map(opp => {
    const breakdown = calculateCompatibilityScore(volunteer, opp);
    let boost = 0;
    const oppString = `${opp.title} ${opp.description} ${opp.category} ${opp.causes.join(' ')} ${opp.requiredSkills.join(' ')} ${opp.location} ${opp.locationType}`.toLowerCase();

    const words = q.split(/\s+/).filter(w => w.length > 2);
    let matchedWords = 0;
    words.forEach(w => {
      if (oppString.includes(w)) {
        matchedWords++;
      }
    });

    if (words.length > 0) {
      boost = (matchedWords / words.length) * 25;
    }

    const adjustedScore = Math.min(99, Math.round(breakdown.overallScore * 0.75 + boost));

    let aiExplanation = `Matched via query "${query}". Aligns with ${opp.category} and your skills in ${breakdown.matchedSkills.length > 0 ? breakdown.matchedSkills.join(', ') : 'community support'}.`;
    if (q.includes('remote') && opp.locationType === 'remote') {
      aiExplanation = `Great remote match for "${query}". Work from home on ${opp.title}.`;
    } else if (q.includes('weekend') && opp.shifts.some(s => s.dayOfWeek === 'Saturday' || s.dayOfWeek === 'Sunday')) {
      aiExplanation = `Perfect weekend opportunity matching your prompt: ${opp.title} on ${opp.shifts.map(s => s.dayOfWeek).join(', ')}.`;
    }

    return {
      opportunity: opp,
      breakdown: {
        ...breakdown,
        overallScore: adjustedScore
      },
      aiExplanation
    };
  }).sort((a, b) => b.breakdown.overallScore - a.breakdown.overallScore);
}
