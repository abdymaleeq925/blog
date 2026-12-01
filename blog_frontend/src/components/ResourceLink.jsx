import exploreIcon from "../assets/icons/exploreIcon.svg";

/** Link that opens the PDF (or the publisher page when there is no PDF) in a new tab. */
const ResourceLink = ({ resource }) => {
  if (!resource?.url) return null;
  const label = resource.hasPdf ? "Open PDF" : "View Source";
  return (
    <a
      className="action-btn resource-link"
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label}: ${resource.title} (opens in a new tab)`}
    >
      {label}{" "}
      <img
        className="explore-icon"
        src={exploreIcon}
        alt="explore-icon"
        aria-hidden="true"
      />
    </a>
  );
};

export default ResourceLink;
