import { Link } from "react-router-dom";

import { trackAboutMe } from "../api/tracker";
import { useTrucker } from "../context/TrackerContext";
import Skills from "../components/skill/Skills";
import Educations from "../components/about/education/Educations";
import Languages from "../components/about/language/Languages";
import { useTrackPage } from "../hooks/useTrackPage";
import Particles from "../components/ui/Particles/Particles";

function About() {
    const { session, source } = useTrucker();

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

    useTrackPage("about-me", () => {
        trackAboutMe({ session, source });
    });

    return (
        <>
            <div className="relative rounded-lg px-6 py-3 border border-highlight shadow-lg bg-light-thirdary">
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
                        connectionDistance={90}
                        particleHoverFactor={1.45}
                        hoverRadius={140}
                        drift="none"
                        driftSpeed={1}
                        alphaParticles={false}
                        disableRotation={false}
                        cameraDistance={2}
                        variation={14}
                        opacity={1}
                        clickBurst
                        intro
                        lightMode
                    />
                </div>

                <div className="mb-6 flex items-center justify-between gap-4 relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-full after:h-1 after:bg-primary after:rounded-full">
                    <h2 className="flex-1 text-3xl font-bold text-primary">
                        Featured Skills
                    </h2>
                </div>

                <div className="relative max-h-90 overflow-auto">
                    <Skills isFeatured>
                        <Skills.SkillItems />
                    </Skills>
                </div>

                <Link
                    to="/portfolio/skills"
                    className="relative mx-auto mt-3 block w-fit rounded-lg border border-highlight bg-light-thirdary! px-5 py-2 text-secondary! font-medium shadow-lg transition-colors! duration-500 hover:border-primary! hover:bg-primary! hover:text-white!"
                >
                    Show all skills
                </Link>
            </div>

            <Languages />

            <Educations />
        </>
    );
}

export default About;
