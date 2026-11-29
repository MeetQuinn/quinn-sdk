/**
 * Career Paths "I'm interested" and Role Skill targets.
 *
 * A Path is a job-title role with Levels. A learner asks to work toward a
 * Path they are not on; their manager is emailed (and reminded once after 7
 * days), and their manager or an org admin adds them, which assigns the Path's
 * first unreached Level's programs, or says not now.
 */

export type CareerPathInterestStatus =
  | 'interested'
  | 'added'
  | 'not_now'
  | 'withdrawn';

/** What the manager or an admin does with a request. */
export type CareerPathInterestDecision = 'add' | 'not_now' | 'remove';

/** The caller's own request for a Path. */
export interface MyPathInterest {
  status: CareerPathInterestStatus;
  askedAt: string;
  /** The manager told when they asked; null when none was set. */
  managerName: string | null;
  managerToldAt: string | null;
  /** When they were added or told not now. */
  decidedAt: string | null;
}

export interface MyPathInterestResult {
  roleId: string;
  interest: MyPathInterest | null;
}

/** One learner's request, as their manager or an admin sees it. */
export interface CareerPathInterest {
  id: string;
  roleId: string;
  roleName: string;
  uid: string;
  name: string;
  status: CareerPathInterestStatus;
  jobTitles: string[];
  managerUid: string | null;
  managerName: string | null;
  askedAt: string;
  remindedAt: string | null;
  decidedAt: string | null;
  decidedByName: string | null;
  /** What they already have toward the Path's first Level. */
  firstLevelItemsMet: number;
  firstLevelItemsTotal: number;
  firstLevelName: string | null;
  /** The caller may add them or say not now. */
  canDecide: boolean;
  /** The caller may take them off the Path (org admins, once added). */
  canRemove: boolean;
}

export interface CareerPathInterestResult {
  interest: CareerPathInterest;
}

/** One Path's open requests and the people added from one. */
export interface CareerPathInterests {
  roleId: string;
  interested: CareerPathInterest[];
  added: CareerPathInterest[];
}

export interface CareerPathRoleInput {
  /** Path (job-title role) id. */
  roleId: string;
}

export interface CareerPathInterestInput {
  /** Request id. */
  interestId: string;
}

export interface CareerPathDecideInput extends CareerPathInterestInput {
  decision: CareerPathInterestDecision;
}

export interface CareerPathAddMemberInput extends CareerPathRoleInput {
  /** The learner's user id. */
  uid: string;
}

/** A level on the proficiency scale a target is picked from. */
export interface SkillLevelOption {
  key: string;
  label: string;
  lowerCutpoint: number;
  order: number;
}

/** One Skill's target for a role. */
export interface RoleSkillTarget {
  skillRubricId: string;
  skillRubricName: string;
  skillName: string | null;
  /** How many of the role's members have a score on it. */
  scoredCount: number;
  /** The level closest to their median score; null with fewer than minScored. */
  medianTier: string | null;
  medianTierLabel: string | null;
  /** The target an admin set; null when the median is used. */
  targetTier: string | null;
  targetTierLabel: string | null;
  targetSetByName: string | null;
  targetSetAt: string | null;
  /** With no target and a median: the level to confirm. */
  suggestedTier: string | null;
  suggestedTierLabel: string | null;
}

export interface RoleSkillTargets {
  roleId: string;
  roleName: string;
  memberCount: number;
  minScored: number;
  levels: SkillLevelOption[];
  skillRubrics: RoleSkillTarget[];
}

export interface RoleSkillTargetsInput {
  roleId: string;
}

export interface SetRoleSkillTargetsInput extends RoleSkillTargetsInput {
  /** tier is a level key; "" clears the target, so the median is used again. */
  targets: { skillRubricId: string; tier: string }[];
}
