// The newest listings, in three columns that drift at different speeds
import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Reveal, SectionTitle } from "./Motion.jsx";
import PropertyImage from "../PropertyImage.jsx";
import Button from "../ui/Button.jsx";
import { EmptyState, FetchState } from "../ui/Feedback.jsx";
import { formatRent } from "../../lib/format.js";

const COLUMNS = [0, 1, 2];
const OFFSETS = ["", "lg:mt-28", "lg:mt-10"];

const uncover = {
  hidden: { clipPath: "inset(100% 0% 0% 0%)" },
  shown: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.1, ease: [0.65, 0, 0.15, 1] } },
};

function Home({ property, tall }) {
  return (
    <Link to={`/properties/${property._id}`} className="group block">
      <motion.span variants={uncover} className="block overflow-hidden">
        <PropertyImage
          property={property}
          width={900}
          className={`aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-105 ${tall ? "lg:aspect-[4/5]" : ""}`}
        />
      </motion.span>
      <span className="mt-4 block font-display text-xl break-words text-teal group-hover:underline">{property.title}</span>
      <span className="mt-1 flex flex-wrap justify-between gap-x-4">
        <span className="font-semibold">{formatRent(property.rent)} per month</span>
        <span className="text-muted">{property.propertyType}</span>
      </span>
      <span className="block text-muted">{property.location}</span>
    </Link>
  );
}

function Columns({ properties }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const middle = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [50, -70]);
  const last = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [20, -30]);
  const shifts = [0, middle, last];

  return (
    <div ref={ref} className="mt-12 grid gap-x-7 gap-y-12 md:grid-cols-3">
      {COLUMNS.map((column) => (
        <motion.ul key={column} style={{ y: shifts[column] }} className={`space-y-12 ${OFFSETS[column]}`}>
          {properties
            .filter((_, index) => index % 3 === column)
            .map((property, row) => (
              // The list item is watched, not the photo: a fully covered photo never counts as visible
              <motion.li key={property._id} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.15 }}>
                <Home property={property} tall={(row + column) % 2 === 0} />
              </motion.li>
            ))}
        </motion.ul>
      ))}
    </div>
  );
}

// request: the result of useFetch("/properties")
export default function Homes({ request }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-16 pb-28 sm:px-10 sm:pt-24 sm:pb-40">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <SectionTitle>Open for visits</SectionTitle>
          <Reveal delay={0.1}>
            <p className="mt-3 max-w-xl text-lg text-muted">The newest approved homes and workplaces. Open one to see its photos and free hours.</p>
          </Reveal>
        </div>
        <Button to="/properties" variant="outline">
          See all properties
        </Button>
      </div>
      <div className="mt-2">
        <FetchState request={request}>
          {({ properties }) =>
            properties.length === 0 ? (
              <EmptyState title="No properties yet">New listings appear here as soon as they are approved.</EmptyState>
            ) : (
              <Columns properties={properties} />
            )
          }
        </FetchState>
      </div>
    </section>
  );
}
