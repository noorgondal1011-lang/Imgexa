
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
    ];
}

export default async function ToolPage({
    params,
}: ToolPageProps) {
    const { tool } = await params;

    return <ToolEditor slug={tool} />;
}
