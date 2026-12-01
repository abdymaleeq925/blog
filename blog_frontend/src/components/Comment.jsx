import ReactMarkdown from "react-markdown";
import dayjs from "dayjs";
import ClearIcon from "@mui/icons-material/esm/Clear";
import { AiFillLike, AiOutlineLike } from "react-icons/ai";

/**
 * One comment with its nested replies.
 * Top-level comments have parentCommentId === null; replies point to their parent.
 */
const Comment = ({
  comment,
  postAuthorId,
  userId,
  isLoggedIn,
  onLoginRequired,
  onLike,
  onReplyToggle,
  onReply,
  onDelete,
  state,
  setState,
}) => {
  const likes = state.commentLikes[comment._id] || [];
  const isLiked = likes.some((like) => like?._id === userId);
  const isReply = Boolean(comment.parentCommentId);
  const isReplyOpen = Boolean(state.isReplyOpen[comment._id]);
  const replyFieldId = `reply-${comment._id}`;

  const handleLike = () => {
    if (!isLoggedIn) return onLoginRequired();
    return onLike(!isLiked, comment._id, isReply);
  };

  const handleReplyClick = () => {
    if (!isLoggedIn) return onLoginRequired();
    return onReplyToggle(comment._id);
  };

  // Replies to a reply are attached to that reply (replyId); replies to a top-level comment use its id.
  const sendReply = () =>
    isReply ? onReply(comment.parentCommentId, comment._id) : onReply(comment._id, null);

  return (
    <div className="comments-box">
      <div className="comment-header">
        <div className="comment-user-info">
          <span className="user-name">{comment.user?.fullName || "Deleted user"}</span>
          {comment.user?._id && comment.user._id === postAuthorId && (
            <span className="author-badge">Author</span>
          )}
        </div>

        {userId && comment.user?._id === userId && (
          <button
            type="button"
            className="icon-btn delete-comment-icon"
            onClick={() => onDelete(comment)}
            aria-label="Delete comment"
          >
            <ClearIcon aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="comment-text">
        <ReactMarkdown>{comment.text}</ReactMarkdown>
        {comment.createdAt && (
          <p className="date">
            <time dateTime={comment.createdAt}>
              {dayjs(comment.createdAt).format("HH:mm")} {dayjs(comment.createdAt).format("DD MMM YYYY")}
            </time>
          </p>
        )}
      </div>
      <div className="comment-actions">
        <div className="comment-like">
          <button
            type="button"
            className="icon-btn"
            onClick={handleLike}
            aria-pressed={isLiked}
            aria-label={isLiked ? "Unlike comment" : "Like comment"}
            style={{ fontSize: "25px" }}
          >
            {isLiked ? <AiFillLike aria-hidden="true" /> : <AiOutlineLike aria-hidden="true" />}
          </button>
          {likes.length > 0 && likes.length < 3 ? (
            <p style={{ margin: 0 }}>{likes.map((like) => like?.fullName).filter(Boolean).join(", ")}</p>
          ) : likes.length >= 3 ? (
            <p style={{ margin: 0 }}>{likes.length} people liked this comment</p>
          ) : null}
        </div>
        <button
          type="button"
          className="btn-reply"
          onClick={handleReplyClick}
          aria-expanded={isReplyOpen}
          aria-controls={isReplyOpen ? replyFieldId : undefined}
        >
          Reply
        </button>
      </div>
      {isReplyOpen && (
        <div className="comments-input-box">
          <label htmlFor={replyFieldId} className="visually-hidden">Write your reply</label>
          <textarea
            id={replyFieldId}
            placeholder="Write your reply..."
            maxLength={2000}
            value={state.replyComment}
            onChange={(e) => setState((prev) => ({ ...prev, replyComment: e.target.value }))}
          />
          <div className="comment-buttons">
            <button
              type="button"
              className="submit-button"
              onClick={sendReply}
              disabled={!state.replyComment.trim()}
            >
              Send
            </button>
            <button type="button" className="submit-button" onClick={() => onReplyToggle(comment._id)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {comment.replies?.length > 0 &&
        comment.replies
          .filter((reply) => reply && typeof reply === "object")
          .map((reply) => (
            <Comment
              key={reply._id}
              comment={reply}
              postAuthorId={postAuthorId}
              userId={userId}
              isLoggedIn={isLoggedIn}
              onLoginRequired={onLoginRequired}
              onLike={onLike}
              onReplyToggle={onReplyToggle}
              onReply={onReply}
              onDelete={onDelete}
              state={state}
              setState={setState}
            />
          ))}
    </div>
  );
};

export default Comment;
