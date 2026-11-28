import { AxiosInstance } from 'axios';
import {
  CourseDiscussionCommentInput,
  CourseDiscussionCommentResult,
  CourseDiscussionGetInput,
  CourseDiscussionListInput,
  CourseDiscussionPage,
  CourseDiscussionPostInput,
  CourseDiscussionReplies,
  CourseDiscussionRepliesInput,
  CourseDiscussionSummary,
} from '../types';

/**
 * Course Discussion, as the signed-in person in their own org. A post shows
 * under their name, and a reply emails the person it answers; only org Owners
 * and Admins and the course's editors can hide and restore.
 */
export class CourseDiscussionService {
  constructor(
    private readonly http: AxiosInstance,
    private readonly assertMutationAllowed: (operation: string) => void
  ) {}

  /** Whether the course has a Discussion for the caller, and its counts. Answers when it is off too. */
  async get(input: CourseDiscussionGetInput): Promise<CourseDiscussionSummary> {
    const resp = await this.http.get<CourseDiscussionSummary>(
      `/courses/${encodeURIComponent(input.courseId)}/discussion`
    );
    return resp.data;
  }

  /** A page of comments, newest first, 20 at a time. */
  async list(input: CourseDiscussionListInput): Promise<CourseDiscussionPage> {
    const resp = await this.http.get<CourseDiscussionPage>(
      `/courses/${encodeURIComponent(input.courseId)}/discussion/comments`,
      { params: { cursor: input.cursor } }
    );
    return resp.data;
  }

  /** Every reply under a comment that the caller can see, oldest first. */
  async replies(
    input: CourseDiscussionRepliesInput
  ): Promise<CourseDiscussionReplies> {
    const resp = await this.http.get<CourseDiscussionReplies>(
      `/discussion-comments/${encodeURIComponent(input.commentId)}/replies`
    );
    return resp.data;
  }

  /** Post a comment, or a reply with `parentId`, as the signed-in person. */
  async post(
    input: CourseDiscussionPostInput
  ): Promise<CourseDiscussionCommentResult> {
    this.assertMutationAllowed('courseDiscussion.post');
    const resp = await this.http.post<CourseDiscussionCommentResult>(
      `/courses/${encodeURIComponent(input.courseId)}/discussion/comments`,
      { body: input.body, parentId: input.parentId, id: input.id }
    );
    return resp.data;
  }

  /** Hide a comment from members. Moderators still see it. */
  async hide(
    input: CourseDiscussionCommentInput
  ): Promise<CourseDiscussionCommentResult> {
    this.assertMutationAllowed('courseDiscussion.hide');
    const resp = await this.http.post<CourseDiscussionCommentResult>(
      `/discussion-comments/${encodeURIComponent(input.commentId)}/hide`
    );
    return resp.data;
  }

  /** Show a hidden comment to members again. */
  async restore(
    input: CourseDiscussionCommentInput
  ): Promise<CourseDiscussionCommentResult> {
    this.assertMutationAllowed('courseDiscussion.restore');
    const resp = await this.http.post<CourseDiscussionCommentResult>(
      `/discussion-comments/${encodeURIComponent(input.commentId)}/restore`
    );
    return resp.data;
  }
}
