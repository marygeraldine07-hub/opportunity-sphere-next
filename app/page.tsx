import HomeClient from "@/app/components/HomeClient";

export default function Home() {
  return (
    <>
      <div
        dangerouslySetInnerHTML={{
          __html: "<!-- Bidvertiser2107353 -->",
        }}
      />
      <HomeClient initialOpportunities={[]} initialError="" />
    </>
  );
}