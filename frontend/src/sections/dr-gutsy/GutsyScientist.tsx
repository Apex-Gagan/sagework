import { Link } from '../../components/navigation/Link';

/** The scientist behind DrGutsy, and how it relates to Sagework. */
export function GutsyScientist() {
  return (
    <div className="sec bg-paper">
      <div className="wrap two">
        <div className="col-[1/span_5]">
          <p className="label">
            <span>
              Meet the scientist behind <span className="normal-case">DrGutsy</span>
            </span>
          </p>
          <h2 className="d2">Dr Shruti Pai</h2>
          <Link to="about" section="hero" className="btn btn-dark">
            Meet the founder <span className="arr">→</span>
          </Link>
        </div>
        <div className="col-[7/span_6]">
          <p className="lede text-ink">
            DrGutsy draws on Dr Shruti Pai’s clinical nutrition and gut microbiome research. As part
            of Sagework’s public education work, it connects scientific understanding with the
            questions women face in everyday life.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-8">
            <Link to="about" section="sagework" className="ul">
              About Sagework <span className="arr">→</span>
            </Link>
            <Link to="knowledge" section="white-papers" className="ul">
              The WISE series <span className="arr">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
