import { Composition } from "remotion";
import { CHAT_DEFAULT, Chat, chatFrames, type ChatProps } from "./shorts/Chat";
import { TREE_DEFAULT, Tree, treeFrames, type TreeProps } from "./shorts/Tree";
import { SHORT_TOTAL, Short } from "./short/Short";
import { STORY_TOTAL, Story } from "./story/Story";
import { STORY_SHORT_TOTAL, StoryShort } from "./story/StoryShort";
import { Guide2, TL } from "./v2/Guide2";
import { LENS_GUIDE_TOTAL, LensGuide } from "./lens/LensGuide";
import { LensShort, lensShortFrames, type LensShortProps } from "./lens/LensShort";
import { TEST_A_FRAMES, TEST_B_FRAMES, TestA, TestB } from "./lens/TestVideos";
import { ZanyShort, zanyFrames, type ZanyProps } from "./lens/ZanyShort";
import { MapZany, mapZanyFrames, type MapZanyProps } from "./lens/MapZany";
import { AD_FRAMES, Ad } from "./last15/Ad";
import { PARENT_FRAMES, ParentShort } from "./last15/ParentShort";
import { DRAMA_FRAMES, DramaShort } from "./last15/DramaShort";
import { TRICK_FRAMES, TrickShort } from "./last15/TrickShort";
import { BIGQ_FRAMES, BigQShort } from "./last15/BigQShort";
import { PaperShort, paperFrames, type PaperProps } from "./last15/PaperShort";
import { L15Short, l15ShortFrames, type L15ShortProps } from "./last15/Shorts";
import { TANK_FRAMES, TankShort } from "./last15/TankShort";
import { NEWTON_FRAMES, NewtonShort } from "./last15/NewtonShort";
import { CORNER_FRAMES, CornerShort } from "./last15/CornerShort";
import { COOKIE_FRAMES, CookieShort } from "./last15/CookieShort";
import { CIRC_FRAMES, CircShort } from "./last15/CircShort";
import { AREA_FRAMES, AreaShort } from "./last15/AreaShort";
import { CONG_FRAMES, CongShort } from "./last15/CongShort";
import { FOLD_FRAMES, FoldShort } from "./last15/FoldShort";
import { CAT_FRAMES, CatShort } from "./last15/CatShort";
import { ENMA_FRAMES, EnmaShort } from "./last15/EnmaShort";
import { ROBO_FRAMES, RoboShort } from "./last15/RoboShort";
import { UFO_FRAMES, UfoShort } from "./last15/UfoShort";
import { HSW_FRAMES, HsWatermelonShort } from "./last15/HsWatermelonShort";

export function Root() {
  return (
    <>
      <Composition id="Guide" component={Guide2} durationInFrames={TL.total} fps={30} width={1920} height={1080} />
      <Composition id="Short" component={Short} durationInFrames={SHORT_TOTAL} fps={30} width={1080} height={1920} />
      <Composition id="Story" component={Story} durationInFrames={STORY_TOTAL} fps={30} width={1920} height={1080} />
      <Composition id="StoryShort" component={StoryShort} durationInFrames={STORY_SHORT_TOTAL} fps={30} width={1080} height={1920} />
      <Composition id="ShortB-Chat" component={Chat} defaultProps={CHAT_DEFAULT} calculateMetadata={({ props }: { props: ChatProps }) => ({ durationInFrames: chatFrames(props) })} durationInFrames={chatFrames(CHAT_DEFAULT)} fps={30} width={1080} height={1920} />
      <Composition id="ShortA-Tree" component={Tree} defaultProps={TREE_DEFAULT} calculateMetadata={({ props }: { props: TreeProps }) => ({ durationInFrames: treeFrames(props) })} durationInFrames={treeFrames(TREE_DEFAULT)} fps={30} width={1080} height={1920} />
      <Composition id="LensGuide" component={LensGuide} durationInFrames={LENS_GUIDE_TOTAL} fps={30} width={1920} height={1080} />
      <Composition id="LensTestA" component={TestA} durationInFrames={TEST_A_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="LensTestB" component={TestB} durationInFrames={TEST_B_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="MapZany" component={MapZany} defaultProps={{ level: "e" } as MapZanyProps} calculateMetadata={({ props }: { props: MapZanyProps }) => ({ durationInFrames: mapZanyFrames(props) })} durationInFrames={mapZanyFrames({ level: "e" })} fps={30} width={1080} height={1920} />
      <Composition id="LensZany" component={ZanyShort} defaultProps={{ stage: "ca" } as ZanyProps} calculateMetadata={({ props }: { props: ZanyProps }) => ({ durationInFrames: zanyFrames(props) })} durationInFrames={zanyFrames({ stage: "ca" })} fps={30} width={1080} height={1920} />
      <Composition id="LensShort" component={LensShort} defaultProps={{ stage: "ca" } as LensShortProps} calculateMetadata={({ props }: { props: LensShortProps }) => ({ durationInFrames: lensShortFrames(props) })} durationInFrames={lensShortFrames({ stage: "ca" })} fps={30} width={1080} height={1920} />
      <Composition id="Last15Paper" component={PaperShort} defaultProps={{ k: "stairs" } as PaperProps} calculateMetadata={({ props }: { props: PaperProps }) => ({ durationInFrames: paperFrames(props) })} durationInFrames={paperFrames({ k: "stairs" })} fps={30} width={1080} height={1920} />
      <Composition id="Last15PaperAd" component={PaperShort} defaultProps={{ k: "clock", ad: true } as PaperProps} calculateMetadata={({ props }: { props: PaperProps }) => ({ durationInFrames: paperFrames(props) })} durationInFrames={paperFrames({ k: "clock", ad: true })} fps={30} width={1080} height={1920} />
      <Composition id="Last15Corner" component={CornerShort} durationInFrames={CORNER_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15HsWatermelon" component={HsWatermelonShort} durationInFrames={HSW_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Ufo" component={UfoShort} durationInFrames={UFO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Robo" component={RoboShort} durationInFrames={ROBO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Enma" component={EnmaShort} durationInFrames={ENMA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Cat" component={CatShort} durationInFrames={CAT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Fold" component={FoldShort} durationInFrames={FOLD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Cong" component={CongShort} durationInFrames={CONG_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Area" component={AreaShort} durationInFrames={AREA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Circ" component={CircShort} durationInFrames={CIRC_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Cookie" component={CookieShort} durationInFrames={COOKIE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Newton" component={NewtonShort} durationInFrames={NEWTON_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Tank" component={TankShort} durationInFrames={TANK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15BigQ" component={BigQShort} durationInFrames={BIGQ_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Trick" component={TrickShort} durationInFrames={TRICK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Drama" component={DramaShort} durationInFrames={DRAMA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Parent" component={ParentShort} durationInFrames={PARENT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Last15Ad" component={Ad} durationInFrames={AD_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Last15Short" component={L15Short} defaultProps={{ k: "zero" } as L15ShortProps} calculateMetadata={({ props }: { props: L15ShortProps }) => ({ durationInFrames: l15ShortFrames(props) })} durationInFrames={l15ShortFrames({ k: "zero" })} fps={30} width={1080} height={1920} />
    </>
  );
}
