import { LuArrowLeft } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

export default function BackBtn() {
    const navigate = useNavigate();
    return (
        <button
            onClick={function () {
                navigate(-1);
            }}
            className="group inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary-lighter cursor-pointer"
        >
            <LuArrowLeft className="transition-transform translate-0.5 duration-100 group-hover:-translate-x-0.75!" />
            Back
        </button>
    );
}
