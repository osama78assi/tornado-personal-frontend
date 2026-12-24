import type { Language, UpdatedLanguage } from "../../../api/language/types";
import { useAuth } from "../../../context/AuthContext";
import LanguageActions from "./LanguageActions";
import { GrLanguage } from "react-icons/gr";

type LanguageCardProps = {
    language: Language;
    loading: boolean;
    onUpdate: (language: UpdatedLanguage) => void;
    refreshLanguages: () => void;
};

function LanguageCard({
    language,
    loading,
    onUpdate,
    refreshLanguages,
}: LanguageCardProps) {
    const { user } = useAuth();

    return (
        <div
            className={`relative w-full min-w-0 rounded-xl border border-highlight bg-light-secondary p-2 transition-[transform_backgroun-color] duration-200 hover:-translate-y-1 hover:bg-light-highlight ${user ? "py-5 px-2" : ""} `}
        >
            <LanguageActions
                language={language}
                loading={loading}
                onUpdate={onUpdate}
                refreshLanguages={refreshLanguages}
            />

            <div className="flex min-w-0 h-full justify-between items-center gap-3 text-center">
                <div className="mt-2">
                    <div className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-highlight p-1.75 text-3xl text-primary">
                        <GrLanguage />
                    </div>
                </div>
                <div className="flex-1 text-start flex flex-col gap-0.5">
                    <h2 className="max-w-full font-bold text-primary text-sm">
                        {language.language}
                    </h2>

                    <p className="text-primary/70 text-xs">
                        {language.proficiencyLevel.split("_").join(" ")}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default LanguageCard;
