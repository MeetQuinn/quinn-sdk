import { AxiosInstance } from 'axios';
import {
  CareerPathAddMemberInput,
  CareerPathDecideInput,
  CareerPathInterestInput,
  CareerPathInterestResult,
  CareerPathInterests,
  CareerPathRoleInput,
  MyPathInterestResult,
  RoleSkillTargets,
  RoleSkillTargetsInput,
  SetRoleSkillTargetsInput,
} from '../types';

const enc = encodeURIComponent;

/**
 * Career Paths "I'm interested" and a role's Skill targets, as the signed-in
 * person in their own org. A learner asks for a Path for themselves; their
 * manager (for their reports) or an org admin sees requests and decides them;
 * Skill targets are for org admins with Skills on. Every write changes what
 * someone is assigned or how they are measured, so ask the person first.
 */
export class CareerPathsService {
  constructor(
    private readonly http: AxiosInstance,
    private readonly assertMutationAllowed: (operation: string) => void
  ) {}

  /** "I'm interested": the caller asks to work toward a Path they are not on. Their manager is emailed. */
  async expressInterest(
    input: CareerPathRoleInput
  ): Promise<MyPathInterestResult> {
    this.assertMutationAllowed('careerPaths.expressInterest');
    const resp = await this.http.post<MyPathInterestResult>(
      `/career-paths/${enc(input.roleId)}/interest`
    );
    return resp.data;
  }

  /** Takes back the caller's open request for a Path. */
  async withdrawInterest(
    input: CareerPathRoleInput
  ): Promise<MyPathInterestResult> {
    this.assertMutationAllowed('careerPaths.withdrawInterest');
    const resp = await this.http.delete<MyPathInterestResult>(
      `/career-paths/${enc(input.roleId)}/interest`
    );
    return resp.data;
  }

  /** One Path's open requests and the people added from one. Admins see all; a manager sees their reports'. */
  async listInterests(input: CareerPathRoleInput): Promise<CareerPathInterests> {
    const resp = await this.http.get<CareerPathInterests>(
      `/career-paths/${enc(input.roleId)}/interests`
    );
    return resp.data;
  }

  /** One request, for the learner's manager or an org admin. */
  async getInterest(
    input: CareerPathInterestInput
  ): Promise<CareerPathInterestResult> {
    const resp = await this.http.get<CareerPathInterestResult>(
      `/career-path-interests/${enc(input.interestId)}`
    );
    return resp.data;
  }

  /** Add the learner to the Path, say not now, or (admins) remove someone added. */
  async decideInterest(
    input: CareerPathDecideInput
  ): Promise<CareerPathInterestResult> {
    this.assertMutationAllowed('careerPaths.decideInterest');
    const resp = await this.http.post<CareerPathInterestResult>(
      `/career-path-interests/${enc(input.interestId)}/decide`,
      { decision: input.decision }
    );
    return resp.data;
  }

  /** "Add to path": puts a learner on a Path, with its first unreached Level's programs. */
  async addMember(
    input: CareerPathAddMemberInput
  ): Promise<CareerPathInterestResult> {
    this.assertMutationAllowed('careerPaths.addMember');
    const resp = await this.http.post<CareerPathInterestResult>(
      `/career-paths/${enc(input.roleId)}/members`,
      { uid: input.uid }
    );
    return resp.data;
  }

  /** A role's Skill targets, with today's median and the suggestion for each Skill. */
  async getSkillTargets(input: RoleSkillTargetsInput): Promise<RoleSkillTargets> {
    const resp = await this.http.get<RoleSkillTargets>(
      `/roles/${enc(input.roleId)}/skill-targets`
    );
    return resp.data;
  }

  /** Set or clear several Skill targets; send each suggestedTier to confirm the suggestions. */
  async setSkillTargets(input: SetRoleSkillTargetsInput): Promise<RoleSkillTargets> {
    this.assertMutationAllowed('careerPaths.setSkillTargets');
    const resp = await this.http.put<RoleSkillTargets>(
      `/roles/${enc(input.roleId)}/skill-targets`,
      { targets: input.targets }
    );
    return resp.data;
  }
}
