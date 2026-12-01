import { AppBar } from "@/components/layout/app-bar.tsx";

/** The signed-in app's pages: the app bar, then the page in a centred column. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppBar />
      <div className="mx-auto w-full max-w-[1280px] px-6 pt-10 pb-20">{children}</div>
    </>
  );
}
