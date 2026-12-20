// A layout stays on the page during navigation, so its animation would play only once.
// A template is created again for each section, so the fade-in plays every time.
export default function AccountTemplate({ children }: { children: React.ReactNode }) {
  return <div className="motion-safe:animate-fade-in">{children}</div>;
}
