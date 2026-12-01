import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";

import { useGetPostsQuery } from "../services/postsApi";
import { POST_CATEGORIES } from "../utils/constants";

import { Button } from "./ui/Button";
import Title from "./Title";
import PostItem from "./PostItem";
import Pager from "./Pager";

const FILTERS = ["All", ...POST_CATEGORIES.map((category) => category.value)];
const POSTS_PER_PAGE = 3;

const HomeBlogs = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category");
  const [active, setActive] = useState(FILTERS.includes(initialCategory) ? initialCategory : "All");
  const [currentPage, setCurrentPage] = useState(1);

  const userId = useSelector((state) => state?.auth?.data?._id);
  const { data, isFetching, isError, refetch } = useGetPostsQuery();

  const filteredPosts = useMemo(() => {
    const posts = data?.posts || [];
    return active === "All" ? posts : posts.filter((post) => post.category === active);
  }, [data?.posts, active]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const currentData = filteredPosts.slice((currentPage - 1) * POSTS_PER_PAGE, currentPage * POSTS_PER_PAGE);

  const selectFilter = (item) => {
    setActive(item);
    setCurrentPage(1);
  };

  return (
    <section className="homeblogs" id="blogs">
      <Title
        tag="A Knowledge Treasure Trove"
        title="Explore FutureTech's In-Depth Blog Posts"
        button={{ text: "View All Blogs", href: "/posts" }}
      />

      <div className="homeblogs-filter" role="group" aria-label="Filter posts by category">
        {FILTERS.map((item) => (
          <Button
            key={item}
            className={`filter-btn ${active === item ? "active" : ""}`}
            btnName={item}
            ariaPressed={active === item}
            onClick={() => selectFilter(item)}
          />
        ))}
      </div>
      <div className="homeblogs-blogs">
        {isFetching ? (
          [...Array(POSTS_PER_PAGE)].map((_, index) => <PostItem key={index} isLoading />)
        ) : isError ? (
          <div className="posts-empty" role="alert">
            <h3>Could not load posts</h3>
            <Button btnName="Try again" onClick={refetch} />
          </div>
        ) : currentData.length > 0 ? (
          currentData.map((post) => <PostItem key={post._id} isLoading={false} userId={userId} post={post} />)
        ) : (
          <div className="posts-empty">
            <h3>No posts found</h3>
            <p>Try another category or check back later.</p>
          </div>
        )}
        <Pager currentPage={currentPage} totalPages={totalPages} onChange={setCurrentPage} iconSize={32} />
      </div>
    </section>
  );
};

export default HomeBlogs;
