import MobileResultBar from "@/components/MobileResultBar";

export default function CalculatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <MobileResultBar />
    </>
  );
}
