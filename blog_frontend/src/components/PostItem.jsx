import { Link } from "react-router-dom";
import dayjs from "dayjs";

import PostSkeleton from "./Skeleton";
import { API_URL } from "../utils/constants";

import exploreIcon from "../assets/icons/exploreIcon.svg";
import likeIcon from "../assets/icons/likeIcon.svg";
import likedIcon from "../assets/icons/likedIcon.svg";
import commentIcon from "../assets/icons/commentIcon.svg";
import shareIcon from "../assets/icons/shareIcon.svg";

import "../styles/postItem.scss";


const DefaultAvatar = ({ className = "" }) => (
  <svg
    aria-hidden="true"
    className={className}
    viewBox="0 0 35 35"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g>
      <path d="M17.5,16.383a8.067,8.067,0,1,1,8.067-8.067A8.076,8.076,0,0,1,17.5,16.383Zm0-13.633a5.567,5.567,0,1,0,5.567,5.566A5.573,5.573,0,0,0,17.5,2.75Z" />
      <path d="M31.477,34.75a1.25,1.25,0,0,1-1.23-1.037A12.663,12.663,0,0,0,17.5,22.852,12.663,12.663,0,0,0,4.753,33.713a1.25,1.25,0,0,1-2.464-.426A15.1,15.1,0,0,1,17.5,20.352,15.1,15.1,0,0,1,32.711,33.287a1.25,1.25,0,0,1-1.02,1.444A1.2,1.2,0,0,1,31.477,34.75Z" />
    </g>
  </svg>
);

/** Top-level comments plus their direct replies (deeper levels are not loaded in the list). */
export const countComments = (comments = []) =>
  comments.reduce((sum, comment) => sum + 1 + (comment.replies?.length || 0), 0);

const PostItem = ({ type = "", isLoading, post, userId }) => {
  const totalComments = countComments(post?.comments);
  const likesCount = post?.likes?.length || 0;
  const sharesCount = (post?.shares?.length || 0) + (post?.anonSharesCount || 0);
  const isLiked = Boolean(userId) && post?.likes?.some((like) => like._id === userId);

  if (isLoading) {
    return <PostSkeleton variant={type} />;
  }

  return (
    <div className={`post-item ${type === "recent" ? "post-item--recent" : type === "list" ? "post-item--list" : ""}`}>
      <div className="post-item-wrapper">
        {type !== "" ? (
          <div className="post-image-container">
            {post?.imageUrl ? (
              <img
                className="post-image"
                src={`${API_URL}${post.imageUrl}`}
                alt=""
                loading="lazy"
              />
            ) : (
              <div className="post-image-placeholder" />
            )}
          </div>
        ) : (
          <div className="post-item-author">
            {post?.user?.avatarUrl ? (
              <img
                className="author-avatar"
                src={`${API_URL}${post.user.avatarUrl}`}
                alt=""
                loading="lazy"
              />
            ) : (
              <DefaultAvatar className="author-avatar" />
            )}
            <div className="author-content">
              <p className="author-name">{post?.user?.fullName}</p>
              <p className="post-item-topic">{post?.category || "Uncategorized"}</p>
            </div>
            <Link className="action-btn mobile-action-btn" to={`/posts/post-detail/${post?._id}`} aria-label={`View blog: ${post?.title}`}>
              View Blog <img src={exploreIcon} alt="" />
            </Link>
          </div>
        )}

        <div className="post-item-content">
          {type === "" && (
            <p className="post-item-content-date">
              {dayjs(post?.createdAt).format("MMMM D, YYYY")}
            </p>
          )}

          <div className="post-item-context">
            <h3 className="post-item-title">{post?.title}</h3>
            {type === "" ? (
              <article className="post-item-description">
                {post?.text?.replace(/#+ /g, '').replace(/\n/g, ' ').replace(/\s+/g, ' ')}
              </article>
            ) : type === "recent" ? (
              <p className="post-item-description">{post?.description}</p>
            ) : (
              <p className="post-item-category">{post?.category}</p>
            )}
          </div>

          {type === "recent" && (
            <div className="post-item-details">
              <div className="info-text">
                <p>Category</p>
                <span>{post?.category}</span>
              </div>
              <div className="info-text">
                <p>Publication Date</p>
                <span>
                  {dayjs(post?.createdAt).format("MMMM D, YYYY")}
                </span>
              </div>
              <div className="info-text">
                <p>Author Name</p>
                <span>{post?.user?.fullName}</span>
              </div>
            </div>
          )}

          <div className="cta-icons">
            <div className="cta-btns">
              <span className="cta-btn" aria-label={`${likesCount} likes`}>
                <img src={isLiked ? likedIcon : likeIcon} alt="" aria-hidden="true" />
                <span aria-hidden="true">{likesCount}</span>
              </span>
              <span className="cta-btn" aria-label={`${totalComments} comments`}>
                <img src={commentIcon} alt="" aria-hidden="true" />
                <span aria-hidden="true">{totalComments}</span>
              </span>
              <span className="cta-btn" aria-label={`${sharesCount} shares`}>
                <img src={shareIcon} alt="" aria-hidden="true" />
                <span aria-hidden="true">{sharesCount}</span>
              </span>
            </div>
            {
              type !== "" && (
                <Link className="action-btn" to={`/posts/post-detail/${post?._id}`} aria-label={`Read more: ${post?.title}`}>Read More {type === "list" && <img src={exploreIcon} alt="" />}</Link>
              )
            }
          </div>
        </div>

        {type === "" && (
          <Link className="action-btn desktop-action-btn" to={`/posts/post-detail/${post?._id}`} aria-label={`View blog: ${post?.title}`}>
            View Blog <img src={exploreIcon} alt="" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default PostItem;