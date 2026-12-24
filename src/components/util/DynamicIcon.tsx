import { fallbackIcon, iconMap } from "../../util/iconMap";

type DynamicIconProps = {
    icon: string;
};

function DynamicIcon({ icon }: DynamicIconProps) {
    const normalizedIcon = icon.toLowerCase().replace(/[^a-z0-9]/g, "");
    const Icon = iconMap[normalizedIcon] ?? fallbackIcon;

    return <Icon />;
}

export default DynamicIcon;
