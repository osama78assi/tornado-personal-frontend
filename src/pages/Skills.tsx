import { useState } from "react";

import { trackSkills } from "../api/tracker";
import { useTrucker } from "../context/TrackerContext";
import SkillCreateButton from "../components/skill/SkillCreateButton";
import SkillsComponent from "../components/skill/Skills";
import { useTrackPage } from "../hooks/useTrackPage";
import Particles from "../components/ui/Particles/Particles";

function Skills() {
    const { session, source } = useTrucker();

    useTrackPage("skills", () => {
        trackSkills({ session, source });
    });

    // Creation lives outside the compound component, so this key notifies it to refresh
    const [creationRefreshKey, setCreationRefreshKey] = useState(0);

    function refreshSkills() {
        setCreationRefreshKey((currentKey) => currentKey + 1);
    }

    const colors = [
        "--color-ice-cyan",
        "--color-sky-blue",
        "--color-periwinkle",
        "--color-soft-violet",
        "--color-lavender-pink",
        "--color-muted-teal",
    ].map((variable) =>
        getComputedStyle(document.documentElement)
            .getPropertyValue(variable)
            .trim(),
    );

    return (
        <section className="flex flex-col gap-6 justify-center bg-light-thirdary! relative p-2 rounded-xl shadow-xl">
            <div className="absolute inset-0 overflow-hidden">
                <Particles
                    particleColors={colors}
                    particleCount={290}
                    particleSpread={15}
                    speed={0.1}
                    particleBaseSize={100}
                    glow={0.9}
                    twinkle={0.2}
                    moveParticlesOnHover
                    hoverEffect="parallax"
                    sizeRandomness={0.55}
                    shape="sparkle"
                    depthOfField={0}
                    connections
                    connectionDistance={110}
                    particleHoverFactor={1.45}
                    hoverRadius={140}
                    drift="none"
                    driftSpeed={1}
                    alphaParticles={false}
                    disableRotation={false}
                    cameraDistance={20}
                    variation={14}
                    opacity={1}
                    clickBurst
                    intro
                    lightMode
                />
            </div>

            <div className="flex items-center justify-between gap-4 relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-full after:h-1 after:bg-primary after:rounded-full">
                <h2 className="flex-1 text-3xl font-bold text-primary">
                    Skills
                </h2>

                <SkillCreateButton onCreated={refreshSkills} />
            </div>

            <div className="relative">
                <SkillsComponent
                    paginate
                    limit={30}
                    refreshKey={creationRefreshKey}
                >
                    <SkillsComponent.SkillPanel />

                    <div className="h-100 overflow-auto pr-2">
                        <SkillsComponent.SkillItems />
                    </div>
                </SkillsComponent>
            </div>
        </section>
    );
}

export default Skills;
