import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import PropertyImage from "../../components/PropertyImage.jsx";
import Button from "../../components/ui/Button.jsx";
import Field from "../../components/ui/Field.jsx";
import Page from "../../components/ui/Page.jsx";
import { EmptyState, FetchState } from "../../components/ui/Feedback.jsx";
import useFetch from "../../hooks/useFetch.js";
import { PROPERTY_TYPES } from "../../lib/constants.js";
import { formatRent } from "../../lib/format.js";

const FILTERS = ["location", "type", "bedrooms", "minRent", "maxRent", "sort"];
const NO_FILTERS = Object.fromEntries(FILTERS.map((name) => [name, ""]));

const SORTS = [
  { value: "", label: "Newest first" },
  { value: "rentAsc", label: "Lowest rent" },
  { value: "rentDesc", label: "Highest rent" },
];

function PropertyCard({ property, index, basePath }) {
  return (
    <motion.li initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
      <Link to={`${basePath}/${property._id}`} className="group block">
        <span className="block overflow-hidden">
          <PropertyImage property={property} className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.03]" />
        </span>
        <span className="mt-4 flex items-baseline justify-between gap-3">
          <span className="min-w-0 font-display text-xl break-words text-teal">{property.title}</span>
          <span className="text-sm whitespace-nowrap text-muted">{property.propertyType}</span>
        </span>
        <span className="block text-muted">{property.location}</span>
        <span className="mt-2 block font-semibold">{formatRent(property.rent)} per month</span>
        <span className="mt-1 block text-sm text-muted">
          {property.bedrooms} bed, {property.bathrooms} bath, {property.area.toLocaleString()} sq ft
        </span>
      </Link>
    </motion.li>
  );
}

// Used in the dashboard and as a public page. basePath: where the property links lead.
// Search settings live in the address bar, so "back" from a property returns to the same results
export default function Browse({ basePath = "/dashboard/properties" }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const applied = Object.fromEntries(FILTERS.map((name) => [name, searchParams.get(name) || ""]));
  const page = Number(searchParams.get("page")) || 1;
  const [form, setForm] = useState(applied);
  const request = useFetch("/properties", { ...applied, page, limit: 9 });
  const hasFilters = FILTERS.some((name) => applied[name]);

  const apply = (filters, nextPage = 1) => {
    const entries = Object.entries(filters).filter(([, value]) => value !== "");
    if (nextPage > 1) entries.push(["page", String(nextPage)]);
    setSearchParams(entries);
  };
  const clear = () => {
    setForm(NO_FILTERS);
    apply(NO_FILTERS);
  };
  const field = (name) => ({ value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });

  return (
    <Page title="Find a property" intro="Every property here is approved and available.">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          apply(form);
        }}
        className="mb-10 grid grid-cols-2 items-end gap-4 bg-sand p-5 sm:p-6 lg:grid-cols-4"
      >
        <Field label="Location" placeholder="City or area" className="col-span-2" {...field("location")} />
        <Field label="Type" options={[{ value: "", label: "Any type" }, ...PROPERTY_TYPES]} {...field("type")} />
        <Field label="Bedrooms" options={[{ value: "", label: "Any" }, "1", "2", "3", "4", "5", "6"]} {...field("bedrooms")} />
        <Field label="Lowest rent" type="number" min="0" placeholder="Rs" {...field("minRent")} />
        <Field label="Highest rent" type="number" min="0" placeholder="Rs" {...field("maxRent")} />
        <Field label="Sort by" options={SORTS} {...field("sort")} />
        <Button type="submit" className="px-3">
          Search
        </Button>
      </form>

      <FetchState request={request}>
        {({ properties, total, pages }) =>
          total === 0 ? (
            <EmptyState
              title="No properties found"
              action={
                hasFilters && (
                  <Button variant="outline" onClick={clear}>
                    Clear search
                  </Button>
                )
              }
            >
              {hasFilters ? "Try a wider rent range or another area." : "Approved listings will appear here."}
            </EmptyState>
          ) : (
            <>
              <p className="mb-5 text-muted" aria-live="polite">
                {total} {total === 1 ? "property" : "properties"}
              </p>
              <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {properties.map((property, index) => (
                  <PropertyCard key={property._id} property={property} index={index} basePath={basePath} />
                ))}
              </ul>
              {pages > 1 && (
                <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-5">
                  <Button small variant="outline" disabled={page <= 1} onClick={() => apply(applied, page - 1)}>
                    Previous
                  </Button>
                  <span>
                    Page {page} of {pages}
                  </span>
                  <Button small variant="outline" disabled={page >= pages} onClick={() => apply(applied, page + 1)}>
                    Next
                  </Button>
                </nav>
              )}
            </>
          )
        }
      </FetchState>
    </Page>
  );
}
