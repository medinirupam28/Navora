import { navigate } from "../lib/router";

const AppLink = ({ to, className = "", children, onClick, ...restProps }) => {
  const handleClick = (event) => {
    onClick?.(event);

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    navigate(to);
  };

  return (
    <a className={className} href={to} onClick={handleClick} {...restProps}>
      {children}
    </a>
  );
};

export default AppLink;
