import "./styles.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import EditButton from "@/components/EditButton";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex flex-col min-h-screen">
        <Navigation />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
        <EditButton />
      </body>
    </html>
  );
}
