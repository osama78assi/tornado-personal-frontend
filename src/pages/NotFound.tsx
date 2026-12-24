import { Button, ConfigProvider } from "antd";
import { LuCompass, LuHouse } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

function NotFound() {
    const navigate = useNavigate();

    function handleGoToPortfolio() {
        navigate("/portfolio");
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-light px-6 py-10">
            <div className="w-full max-w-xl rounded-lg border border-highlight bg-light-secondary p-8 text-center shadow-lg">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-light-highlight text-primary">
                    <LuCompass className="text-3xl" />
                </div>

                <p className="mb-2 text-6xl font-bold text-primary">404</p>

                <h1 className="mb-3 text-2xl font-semibold text-primary">
                    Page not found
                </h1>

                <p className="mb-8 text-secondary">
                    The page you are looking for does not exist or may have been moved.
                </p>

                <ConfigProvider
                    theme={{
                        token: {
                            colorPrimary: "var(--color-primary)",
                            colorPrimaryHover: "var(--color-primary-lighter)",
                            colorPrimaryActive: "var(--color-primary-lighteset)",
                        },
                    }}
                >
                    <Button
                       className="bg-primary! text-light! hover:bg-primary-lighteset!"
                        size="large"
                        icon={<LuHouse />}
                        onClick={handleGoToPortfolio}
                    >
                        Go to Portfolio
                    </Button>
                </ConfigProvider>
            </div>
        </main>
    );
}

export default NotFound;
