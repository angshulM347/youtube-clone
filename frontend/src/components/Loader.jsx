const Loader = ({ text }) => (
  <div className="page-center">
    <div className="spinner" />
    {text && <p>{text}</p>}
  </div>
);

export default Loader;
