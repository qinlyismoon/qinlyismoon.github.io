import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAppSettings } from "../../context/AppSettingsContext";
import { usePageTransition } from "../../context/PageTransitionContext";
import AboutChineseName from "../about/AboutChineseName";
import BentoSquareTile from "./BentoSquareTile";
import HomeAboutTile from "./HomeAboutTile";
import HomeRotatingLine from "./HomeRotatingLine";
import HomeStatusTiles from "./HomeStatusTiles";
import VibeFolderTile from "./VibeFolderTile";
import HobbyListTile from "./HobbyListTile";
import TeachingTile from "./TeachingTile";
import PhotoNotebookTile from "./PhotoNotebookTile";
import VisitorCountTile from "./VisitorCountTile";
import SelectedWorkRail from "./SelectedWorkRail";
import { getHomeCopy } from "../../lib/copy";
import { getHomeBentoCopy } from "../../lib/homeBento";
import { PORTFOLIO_LINKS } from "../../lib/links";
import {
  DESK_PROJECT,
  HOME_VIBE_FOLDER_IDS,
  getHomeRails,
  getProjectById,
} from "../../lib/caseStudies";
import { useAudienceLens, withLensSearch } from "../../lib/audienceLens";
import { LIBRARY_PATH } from "../../lib/routes";
import PageCopyright from "../shared/PageCopyright";

export default function HomeBento() {
  const { language } = useAppSettings();
  const copy = useMemo(() => getHomeCopy(language), [language]);
  const lens = useAudienceLens();
  const bento = useMemo(() => getHomeBentoCopy(language, lens), [language, lens]);
  const navigate = useNavigate();
  const {
    navigateToDesk,
    navigateToAbout,
    navigateToLibrary,
    navigateToTeaching,
    navigateToPhotography,
  } = usePageTransition();

  const rails = useMemo(() => getHomeRails(lens), [lens]);
  const furin = useMemo(() => getProjectById("onomichi-furin"), []);
  // Vibe folder uses static thumbs; the front Furin square keeps the gif.
  // Phoebe's Desk rides along as a folder cover; it opens the desk itself.
  const vibeProjects = useMemo(
    () => [
      ...HOME_VIBE_FOLDER_IDS.map(getProjectById).filter(Boolean),
      { ...DESK_PROJECT, title: bento.deskTitle },
    ],
    [bento.deskTitle],
  );

  const handleOpen = (project) => {
    if (project?.id === DESK_PROJECT.id) {
      navigateToDesk({ silent: true });
      return;
    }
    // Furin: jump straight into the live prototype. Swim Balance (no
    // live site) opens its case study.
    if (project?.liveUrl && project.id === "onomichi-furin") {
      window.open(project.liveUrl, "_blank", "noopener,noreferrer");
      return;
    }
    navigate(withLensSearch(`/${project.id}`), { state: { from: "home" } });
  };

  // Selected work always opens the case-study detail — Emotion Garden
  // included. Only the Playground folder jumps to the live site.
  const openCaseStudy = (project) => {
    navigate(withLensSearch(`/${project.id}`), { state: { from: "home" } });
  };

  const openFurinLive = () => {
    if (!furin?.liveUrl) return;
    window.open(furin.liveUrl, "_blank", "noopener,noreferrer");
  };

  const openSpatialCatalogue = () => {
    navigateToLibrary({ silent: true, section: "three-d" });
  };

  const openVibeCatalogue = () => {
    navigateToLibrary({ silent: true, section: "playground" });
  };

  // Folder, visitors and the photo notebook share one row.
  const playgroundRow = (
    <div className="home-bento__split home-bento__split--trio">
      <VibeFolderTile
        projects={vibeProjects}
        label={bento.vibeFolderLabel}
        allLabel={bento.vibeFolderAll}
        onOpenProject={handleOpen}
        onOpenAll={openVibeCatalogue}
      />
      <PhotoNotebookTile
        label={bento.notebookLabel}
        openLabel={bento.notebookOpen}
        onOpen={() => navigateToPhotography({ silent: true })}
      />
      <VisitorCountTile label={bento.visitorsLabel} />
    </div>
  );

  return (
    <div className="home-bento">
      <header className="home-bento__masthead">
        <div className="home-bento__brand">
          <img
            className="home-bento__logo"
            src="/name-logo-bold.png"
            alt=""
            aria-hidden="true"
            width="1100"
            height="900"
          />
          <div className="home-bento__name-row">
            <h1 className="home-bento__name">
              {copy.name}
              <span className="home-bento__name-en"> ({copy.nameEn})</span>
            </h1>
            <AboutChineseName
              akaLabel={copy.akaLabel}
              chineseName={copy.chineseName}
              cardAriaLabel={copy.nameCardAria}
            />
          </div>
        </div>

        {/* Identity chip + contact: two proximity groups on one baseline.
            Positioning lives in the About tile, not under the name. */}
        <div className="home-bento__meta">
          <div className="home-bento__identity">
            <HomeRotatingLine lines={bento.rotatingLines} />
          </div>
          <nav
            className="home-bento__links home-bento__links--masthead"
            aria-label={language === "zh" ? "联系方式" : "Contact"}
          >
            <a href={PORTFOLIO_LINKS.email}>{copy.email}</a>
            <a href={PORTFOLIO_LINKS.github} target="_blank" rel="noreferrer">
              GitHub
              <span className="external-arrow" aria-hidden="true">
                ↗︎
              </span>
            </a>
            <a href={PORTFOLIO_LINKS.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
              <span className="external-arrow" aria-hidden="true">
                ↗︎
              </span>
            </a>
          </nav>
        </div>
      </header>

      <section className="bento-grid" aria-label="Home">
        <div className="home-about-row">
          <HomeAboutTile
            copy={bento}
            onMore={() => navigateToAbout({ silent: true })}
          />
          <div className="home-about-row__side">
            <BentoSquareTile
              label={bento.furinLabel}
              title={bento.furinCta}
              image="/onomichi-furin-thumb.webp"
              onClick={openFurinLive}
              external
              desaturate
              className="bento-tile--compact bento-tile--furin-cta"
            />
            <BentoSquareTile
              label={bento.deskLabel}
              title={bento.deskTitle}
              image="/desk-preview.webp"
              onClick={() => navigateToDesk({ silent: true })}
              className="bento-tile--compact bento-tile--desk-curtain"
              showCurtain
            />
          </div>
        </div>

        {rails.blocks.map((block, index) => {
          // The first work block is full size; the rest use compact cards.
          const compact = index > 0;
          if (block === "selected") {
            return (
              <SelectedWorkRail
                key={block}
                projects={rails.selected}
                onOpen={openCaseStudy}
                frameLabel={bento.selectedWorkLabel}
                allLabel={bento.selectedWorkAll}
                onOpenAll={() => navigateToLibrary()}
                compact={compact}
              />
            );
          }
          if (block === "spatial") {
            return (
              <SelectedWorkRail
                key={block}
                projects={rails.spatial}
                onOpen={handleOpen}
                frameLabel={bento.spatialLabel}
                allLabel={bento.spatialAll}
                onOpenAll={openSpatialCatalogue}
                compact={compact}
                autoplay
              />
            );
          }
          return (
            <div key={block} className="home-bento__chapter">
              <p className="home-bento__bridge">{bento.vibeBridge}</p>
              {playgroundRow}
            </div>
          );
        })}

        <div className="home-bento__chapter">
          <p className="home-bento__bridge">{bento.teachingBridge}</p>
          <TeachingTile
            label={bento.teachingLabel}
            note={bento.teachingNote}
            moreLabel={bento.teachingMore}
            onClick={() => navigateToTeaching({ silent: true })}
          />
        </div>

        {/* Life: what I do, and where I live. The sentence belongs to the
            city card, so on phones it moves down to sit right above it. */}
        <div className="home-bento__split home-bento__split--life">
          <p className="home-bento__bridge home-bento__bridge--life">{bento.statusBridge}</p>
          <HobbyListTile label={bento.hobbiesLabel} items={bento.hobbies} />
          <HomeStatusTiles language={language} copy={bento} />
        </div>
      </section>

      <PageCopyright />

      <a className="visually-hidden" href={withLensSearch(LIBRARY_PATH)}>
        {bento.allProjects}
      </a>
    </div>
  );
}
