import { getPublicPortfolio, portfolioKindLabel, publicPortfolioUrl } from "@/lib/cms-portfolio";

export default async function CmsGallery() {
  const items = await getPublicPortfolio();
  if (!items.length) return null;
  return (
    <section className="cmsPortfolio" aria-labelledby="cms-portfolio-title">
      <div className="cmsPortfolioIntro">
        <p className="cmsPortfolioEyebrow">Selected studio work</p>
        <h2 id="cms-portfolio-title">Recent work from The Story House</h2>
        <p>Book covers, interiors and launch materials prepared with care for authors and publishers.</p>
      </div>
      <div className="cmsPortfolioGrid">
        {items.map((item) => {
          const asset = item.portfolio_assets?.find(
            (candidate) => candidate.status === "published" && candidate.scan_status === "clean",
          );
          const src = publicPortfolioUrl(asset?.public_key ?? null);
          if (!src || !asset) return null;
          return (
            <article className="cmsPortfolioCard" key={item.id}>
              <div className="cmsPortfolioImage">
                <img src={src} alt={asset.alt_text} loading="lazy" />
              </div>
              <div className="cmsPortfolioCardCopy">
                <p className="cmsPortfolioMeta">{portfolioKindLabel(item.kind)}{item.genre ? ` · ${item.genre}` : ""}</p>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                {item.service && <span>{item.service}</span>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
