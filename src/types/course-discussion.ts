// Course Discussion: the comments under a course. Every call acts as the
// signed-in person in their own org, and answers what they would see in the
// app.

export type CourseDiscussionAuthorTag = 'admin' | 'author' | '';

export interface CourseDiscussionAuthor {
  uid: string;
  name: string;
  avatarUrl: string | null;
  /** "admin" (an org Owner or Admin), "author" (can edit the course) or "" (a member). */
  tag: CourseDiscussionAuthorTag;
}

export interface CourseDiscussionComment {
  id: string;
  /** Set on replies. */
  parentId: string | null;
  /** Deleted (or hidden, for a member) but kept for its replies; body and author are then empty. */
  removed: boolean;
  /** Plain text, up to 1,000 characters. */
  body: string;
  author: CourseDiscussionAuthor | null;
  /** The signed-in person wrote it. */
  mine: boolean;
  createdAt: string;
  editedAt: string | null;
  reportedByMe: boolean;
  /** Moderators only. */
  hidden: boolean;
  /** Moderators only. */
  hiddenByName: string | null;
  /** Moderators only. */
  hiddenAt: string | null;
  /** Moderators only. */
  reportCount: number;
  /** Every reply the caller can see; `replies` holds the first two. */
  replyCount: number;
  replies: CourseDiscussionComment[];
}

export interface CourseDiscussionSummary {
  /** The org has the feature and the course has not turned it off. */
  on: boolean;
  orgFeatureOn: boolean;
  courseSwitchOn: boolean;
  /** The caller may hide and restore comments. */
  canModerate: boolean;
  /** Comments and replies members see. */
  count: number;
  /** Moderators only: live comments someone reported. */
  reportedCount: number;
}

export interface CourseDiscussionGetInput {
  courseId: string;
}

export interface CourseDiscussionListInput {
  courseId: string;
  /** `nextCursor` of the page before; leave out for the first page. */
  cursor?: string;
}

export interface CourseDiscussionPage {
  /** Newest first, 20 a page, each with its first two replies. */
  comments: CourseDiscussionComment[];
  nextCursor: string | null;
}

export interface CourseDiscussionRepliesInput {
  commentId: string;
}

export interface CourseDiscussionReplies {
  /** Oldest first. */
  replies: CourseDiscussionComment[];
}

export interface CourseDiscussionPostInput {
  courseId: string;
  /** Plain text, up to 1,000 characters. */
  body: string;
  /** Reply to this comment. */
  parentId?: string;
  /** A UUID you make; sending the same post again makes no second comment. */
  id?: string;
}

export interface CourseDiscussionCommentInput {
  commentId: string;
}

export interface CourseDiscussionCommentResult {
  /** Null when the comment no longer shows at all. */
  comment: CourseDiscussionComment | null;
}
