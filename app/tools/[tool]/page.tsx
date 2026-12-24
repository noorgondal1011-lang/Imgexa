
import SiteHeader from "../../../components/SiteHeader";
import SiteFooter from "../../../components/SiteFooter";
import QuickTool from "../../../components/QuickTool";
import ToolEditor from "../../../components/ToolEditor";

export const instant = false;
type ToolPageProps = {
    params: Promise<{
        tool: string;
    }>;
};

export function generateStaticParams() {
    return [
        { tool: "png-to-jpg" },
        { tool: "image-compressor" },
        { tool: "image-resizer" },
        { tool: "background-remover" },
        { tool: "jpg-to-png" },
        { tool: "webp-converter" },
        { tool: "rotate-flip" },
        { tool: "black-and-white" },
    ];
}

export default async function ToolPage({
    params,
}: ToolPageProps) {
    const { tool } = await params;

    return (
        <>
            <SiteHeader />
            {["background-remover", "png-to-jpg", "jpg-to-png", "image-compressor", "image-resizer", "webp-converter", "rotate-flip", "black-and-white"].includes(tool) ? <QuickTool key={tool} slug={tool} /> : <ToolEditor slug={tool} />}
            <SiteFooter />
        </>
    );
}
