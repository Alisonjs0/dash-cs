import "./globals.css";
import { Plus_Jakarta_Sans } from "next/font/google";
import { DashboardProvider } from "@/lib/contexts/DashboardContext";
import AuthGuard from "@/components/AuthGuard";

const bodyFont = Plus_Jakarta_Sans({ 
    subsets: ["latin"],
    weight: ["200", "300", "400", "500", "600", "700", "800"]
});

export const metadata = {
    title: "Dash Closers | Premium Dashboard",
    description: "Monitoramento de alta performance para SDRs e Closers",
};

export default function RootLayout({ children }) {
    return (
        <html lang="pt-BR">
            <body className={`${bodyFont.className} bg-background text-foreground antialiased overflow-x-hidden p-0 m-0`}>
                <DashboardProvider>
                    <AuthGuard>
                        {children}
                    </AuthGuard>
                </DashboardProvider>
            </body>
        </html>
    );
}
