import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ImageUploader from "../../components/ImageUploader.jsx";
import SlotPicker from "../../components/SlotPicker.jsx";
import Button from "../../components/ui/Button.jsx";
import Field from "../../components/ui/Field.jsx";
import Page from "../../components/ui/Page.jsx";
import { FetchState } from "../../components/ui/Feedback.jsx";
import useAction from "../../hooks/useAction.js";
import useFetch from "../../hooks/useFetch.js";
import api from "../../api/client.js";
import { PROPERTY_TYPES } from "../../lib/constants.js";

const EMPTY = {
  title: "",
  description: "",
  propertyType: "House",
  rent: "",
  location: "",
  bedrooms: "",
  bathrooms: "",
  area: "",
  amenities: [],
};

const validate = (form) => {
  const errors = {};
  for (const name of ["title", "description", "location"]) {
    if (!form[name].trim()) errors[name] = "This is required";
  }
  for (const name of ["rent", "area"]) {
    if (!(Number(form[name]) >= 1)) errors[name] = "Enter a number above 0";
  }
  for (const name of ["bedrooms", "bathrooms"]) {
    const number = Number(form[name]);
    if (form[name] === "" || !Number.isInteger(number) || number < 0) errors[name] = "Enter 0 or a whole number";
  }
  return errors;
};

function Section({ title, note, children }) {
  return (
    <section className="grid gap-6 border-t border-line py-8 lg:grid-cols-[14rem_1fr]">
      <div>
        <h2 className="text-xl">{title}</h2>
        {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      </div>
      <div>{children}</div>
    </section>
  );
}

function Form({ property }) {
  const navigate = useNavigate();
  const { busy, run } = useAction();
  const [form, setForm] = useState(() => {
    const source = property || EMPTY;
    const values = Object.fromEntries(Object.keys(EMPTY).map((name) => [name, source[name]]));
    return { ...values, amenities: source.amenities.join(", ") };
  });
  const [images, setImages] = useState(property?.images || []);
  const [slots, setSlots] = useState([]);
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);

  const field = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (event) => {
      setForm({ ...form, [name]: event.target.value });
      setErrors({ ...errors, [name]: "" });
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    const [firstError] = Object.keys(found);
    if (firstError) {
      event.target.elements[firstError].focus();
      return;
    }

    const body = {
      ...form,
      amenities: form.amenities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      images: images.map(({ fileId }) => ({ fileId })),
    };
    const saved = property
      ? await run(() => api.put(`/properties/${property._id}`, body), "Property saved")
      : await run(() => api.post("/properties", { ...body, visitSlots: slots }), "Property sent for approval");
    if (saved) navigate("/dashboard/listings");
  };

  return (
    <form onSubmit={submit} noValidate>
      <Section title="Details">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Title" maxLength={120} placeholder="Two-bedroom apartment in Gulshan" className="sm:col-span-2" {...field("title")} />
          <Field label="Description" rows={5} maxLength={3000} className="sm:col-span-2" {...field("description")} />
          <Field label="Location" placeholder="Block 5, Gulshan, Karachi" {...field("location")} />
          <Field label="Property type" options={PROPERTY_TYPES} {...field("propertyType")} />
          <Field label="Monthly rent (Rs)" type="number" min="1" inputMode="numeric" {...field("rent")} />
          <Field label="Area (sq ft)" type="number" min="1" inputMode="numeric" {...field("area")} />
          <Field label="Bedrooms" type="number" min="0" inputMode="numeric" {...field("bedrooms")} />
          <Field label="Bathrooms" type="number" min="0" inputMode="numeric" {...field("bathrooms")} />
          <Field
            label="Amenities (optional)"
            hint="Separate them with commas"
            placeholder="Parking, Lift, Balcony"
            className="sm:col-span-2"
            {...field("amenities")}
          />
        </div>
      </Section>

      <Section title="Photos" note="The first photo is shown in search.">
        <ImageUploader images={images} setImages={setImages} onBusyChange={setUploading} />
      </Section>

      {!property && (
        <Section title="Visit hours" note="Tenants can only request the hours you open. You can change them any time.">
          <SlotPicker value={slots} onChange={setSlots} />
        </Section>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-8">
        {property?.status === "Approved" && (
          <p className="mr-auto text-muted">Changes need a new approval before the listing is public again.</p>
        )}
        <Button variant="outline" to="/dashboard/listings">
          Cancel
        </Button>
        <Button type="submit" busy={busy} disabled={uploading}>
          {property ? "Save changes" : "Send for approval"}
        </Button>
      </div>
    </form>
  );
}

export default function ListingForm() {
  const { id } = useParams();
  const request = useFetch(id ? `/properties/${id}` : null);
  return (
    <Page title={id ? "Edit property" : "Add property"}>
      {id ? <FetchState request={request}>{({ property }) => <Form property={property} />}</FetchState> : <Form />}
    </Page>
  );
}
