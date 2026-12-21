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

  let skillsScore = 100;
  if (reqSkills.length > 0) {
    const reqRatio = reqMatchedCount / reqSkills.length;
    const prefRatio = prefSkills.length > 0 ? (prefMatchedCount / prefSkills.length) : 1;
    skillsScore = Math.round((reqRatio * 0.75 + prefRatio * 0.25) * 100);
  } else if (prefSkills.length > 0) {
    skillsScore = Math.round((prefMatchedCount / prefSkills.length) * 100);
  } else {
    skillsScore = 90; // Default when no rigid skills required
  }

  // 2. CAUSE / INTERESTS SCORE (Weight: 25%)
  const oppCauses = opportunity.causes || [opportunity.category];
  let causeMatchesCount = 0;
  oppCauses.forEach(c => {
    if (volunteer.interests.some(vi => skillMatches(vi, c) || skillMatches(vi, opportunity.category))) {
      causeMatchesCount++;
    }
  });
  const interestsScore = oppCauses.length > 0
    ? Math.min(100, Math.round(Math.max(causeMatchesCount / oppCauses.length, 0.4) * 100))
    : 80;

  // 3. AVAILABILITY SCORE (Weight: 20%)
  const volunteerDays = volunteer.availability.days;
  const volunteerSlots = volunteer.availability.timeSlots;

  let availabilityScore = 75;
  if (opportunity.shifts && opportunity.shifts.length > 0) {
    let matchingShiftsCount = 0;
    opportunity.shifts.forEach(shift => {
      const dayMatches = volunteerDays.includes(shift.dayOfWeek);
      const slot = determineTimeSlot(shift.startTime);
      const slotMatches = volunteerSlots.includes(slot) || volunteerSlots.includes('Flexible');
      if (dayMatches && slotMatches) {
        matchingShiftsCount++;
      } else if (dayMatches || slotMatches) {
        matchingShiftsCount += 0.5;
      }
    });
    availabilityScore = Math.min(100, Math.round((matchingShiftsCount / opportunity.shifts.length) * 100));
    if (availabilityScore < 40) availabilityScore = 45; // baseline partial fit
  }

  // 4. EXPERIENCE SCORE (Weight: 10%)
  let experienceScore = 100;
  if (opportunity.requiredExperience && opportunity.requiredExperience !== 'Any') {
    const reqLevelVal = EXPERIENCE_WEIGHTS[opportunity.requiredExperience];
    const volLevelVal = EXPERIENCE_WEIGHTS[volunteer.experienceLevel];
    if (volLevelVal >= reqLevelVal) {
      experienceScore = 100;
    } else {
      experienceScore = Math.round((volLevelVal / reqLevelVal) * 80);
    }
  }

  // 5. LOCATION SCORE (Weight: 10%)
  let locationScore = 95;
  if (opportunity.locationType === 'remote') {
    if (volunteer.remotePreference === 'remote' || volunteer.remotePreference === 'hybrid' || volunteer.remotePreference === 'any') {
      locationScore = 100;
    } else {
      locationScore = 75;
    }
  } else {
    // In-person or hybrid
    if (volunteer.remotePreference === 'remote') {
      locationScore = 40;
    } else {
      const volCity = volunteer.location.toLowerCase();
      const oppCity = opportunity.location.toLowerCase();
      if (volCity.includes(oppCity) || oppCity.includes(volCity)) {
        locationScore = 100;
      } else {
        locationScore = 80;
      }
    }
  }

  // OVERALL WEIGHTED CALCULATION
  const overallScore = Math.round(
    skillsScore * 0.35 +
    interestsScore * 0.25 +
    availabilityScore * 0.20 +
    experienceScore * 0.10 +
    locationScore * 0.10
  );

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
