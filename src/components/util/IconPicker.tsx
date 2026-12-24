import { iconMap } from "../../util/iconMap";
import DynamicIcon from "./DynamicIcon";

type IconPickerProps = {
    selectedIcon?: string;
    onPick: (icon: string) => void;
};

function IconPicker({ selectedIcon, onPick }: IconPickerProps) {
    return (
        <div className="max-h-60 overflow-y-auto rounded-lg border border-highlight bg-light-secondary p-4">
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {Object.keys(iconMap).map(function (iconName) {
                    return (
                        <button
                            key={`icon-${iconName}`}
                            type="button"
                            onClick={function () {
                                onPick(iconName);
                            }}
                            className={`flex flex-col items-center gap-2 rounded-lg border p-3 text-primary transition-colors hover:bg-light-highlight cursor-pointer ${
                                selectedIcon === iconName
                                    ? "border-primary bg-highlight/30"
                                    : "border-highlight"
                            }`}
                        >
                            <span className="text-2xl">
                                <DynamicIcon icon={iconName} />
                            </span>

                            <span className="text-xs break-all">
                                {iconName}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default IconPicker;
