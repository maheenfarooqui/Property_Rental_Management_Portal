import { useEffect } from "react";
import Hero from "../components/landing/Hero.jsx";
import Homes from "../components/landing/Homes.jsx";
import Roles from "../components/landing/Roles.jsx";
import VisitJourney from "../components/landing/VisitJourney.jsx";
import { Reveal } from "../components/landing/Motion.jsx";
import Button from "../components/ui/Button.jsx";
import useFetch from "../hooks/useFetch.js";

export default function Landing() {
  const request = useFetch("/properties", { limit: 6 });

  // The listings push everything below them down, so a link such as "/#visits" is followed again once they are here
  useEffect(() => {
    if (!request.loading && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [request.loading]);

  return (
    <>
      <Hero />
      <Homes request={request} />
      <VisitJourney />
      <Roles properties={request.data?.properties || []} />
      <section className="mx-auto max-w-7xl px-5 pt-24 pb-16 text-center sm:px-10 sm:pt-32">
        <Reveal>
          <h2 className="mx-auto max-w-3xl text-3xl leading-tight tracking-[0.05em] uppercase sm:text-5xl">See it before you decide</h2>
          <p className="mx-auto mt-4 mb-8 max-w-lg text-lg text-balance text-muted">Browsing is free and needs no account. You only log in to request a visit.</p>
          <Button to="/properties">Browse properties</Button>
        </Reveal>
      </section>
    </>
  );
}
