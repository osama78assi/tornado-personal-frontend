import { LuGithub, LuLinkedin, LuMail, LuPhone } from "react-icons/lu";

import { trackContact } from "../api/tracker";
import { useTrucker } from "../context/TrackerContext";
import { useTrackPage } from "../hooks/useTrackPage";
import ContactCard from "../components/contact/ContactCard";
import Scanner from "../components/ui/Scanner/Scanner";

const contactLinks = [
    {
        title: "LinkedIn",
        icon: <LuLinkedin />,
        sentence: "Connect with me professionally through",
        link: "https://www.linkedin.com/in/osama-assi-a97876188/",
        isLink: true,
        linkText: "my LinkedIn profile",
    },
    {
        title: "GitHub",
        icon: <LuGithub />,
        sentence: "Explore my projects and code on",
        link: "https://github.com/osama78assi",
        isLink: true,
        linkText: "my GitHub profile",
    },
    {
        title: "Phone number",
        icon: <LuPhone />,
        sentence: "Call me directly at",
        link: "+971 54 479 7873",
        isLink: false,
    },
    {
        title: "Email",
        icon: <LuMail />,
        sentence: "Send me a message at",
        link: "osama78assi@gmail.com",
        isLink: false,
    },
];

function Contact() {
    const { session, source } = useTrucker();

    useTrackPage("contact", () => {
        trackContact({ session, source });
    });

    const colors = [
        "--color-ice-cyan",
        "--color-sky-blue",
        "--color-periwinkle",
    ].map((color) =>
        getComputedStyle(document.documentElement).getPropertyValue(color),
    );

    return (
        <section className="relative rounded-lg p-6 border border-highlight shadow-lg bg-light-secondary">
            <h2 className="relative text-2xl font-semibold text-primary mb-6 pb-3 after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-primary">
                Contact me
            </h2>

            <div className="relative z-1 flex flex-col gap-3">
                {contactLinks.map(function (contact) {
                    return (
                        <ContactCard
                            key={`contact-${contact.title}`}
                            title={contact.title}
                            icon={contact.icon}
                            sentence={contact.sentence}
                            link={contact.link}
                            isLink={contact.isLink}
                            linkText={contact.linkText}
                        />
                    );
                })}
            </div>

            <div className="absolute inset-0 opacity-50">
                <Scanner
                    color1={colors[0]}
                    color2={colors[1]}
                    color3={colors[2]}
                    speed={0.8}
                    sweepSpeed={0.53}
                    sweepWidth={1.05}
                    trail={0.73}
                    ripple={0.22}
                    bandDensity={11}
                    glow={0.8}
                    scanDirection="vertical"
                    colorSpread={0.25}
                    scanline
                    scanlineIntensity={0.4}
                    mouseInteraction
                    clickEffect="ping"
                    reverse={false}
                    scale={1.7}
                    frequency={2.65}
                    lineWidth={0.7}
                    brightness={0.5}
                    vignette={0.3}
                    grain
                    grainIntensity={0.04}
                    opacity={1}
                    mouseMode="attract"
                    mouseRadius={0.5}
                    mouseStrength={0.7}
                    intro
                    lightMode
                />
            </div>
        </section>
    );
}

export default Contact;
